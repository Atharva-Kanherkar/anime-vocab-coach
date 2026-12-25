// Content-script bundle: the whole learning pipeline. Loads after
// vendor/kuromoji.js (separate script in the manifest, load order matters).
import { log, warn } from "../lib/log";
import * as storage from "../lib/storage";
import * as dict from "../lib/dictionary";
import * as tokenizer from "../lib/tokenizer";
import { tokenizeEnglish } from "../lib/english-tokenize";
import { pickTargetSmart } from "../lib/pick-target";
import * as overlay from "../lib/overlay";
import { showLensLine, hideLens, clearLensLine, updateLensLine, endLensLine, setLensBaseline } from "../lib/sub-lens";
import { cueAt, parseTimedText } from "../lib/netflix-tracks";
import { EpisodeSubs, glossaryReadings, type BatchResponse } from "../lib/episode-subs";
import { SubTranslator, type SubResponse } from "../lib/subs-client";
import type { SubScript } from "../lib/dual-line";
import { installKeyShield } from "../lib/key-shield";
import { SubtitleHistory } from "../lib/subtitle-history";
import { requestAnimeContext, peekAnimeContext } from "../lib/anime-context-client";
import { youtubeAdapter } from "../lib/adapters/youtube";
import { netflixAdapter } from "../lib/adapters/netflix";
import { genericAdapter } from "../lib/adapters/generic";
import { hasEnglish, matchesTargetScript, setAdapterDirection } from "../lib/adapters/util";
import { audioLang, normalizeDirection } from "../lib/direction";
import { requestExtractWords, overlayFromExtract } from "../lib/extract-words-client";
import { deriveCacheKey, sessionIdentity, type PlatformId } from "../lib/cache-key";
import { lookupTranscript } from "../lib/transcript-client";
import { CueLedger } from "../lib/cue-ledger";
import { createEpisodeQuiz } from "../lib/episode-quiz-controller";
import { cloudAppUrl } from "../config";
import { lessonUrl, wordsHeard, type CourseLesson } from "../lib/course-listening";
import { lensPieceDelayMs, splitForLens } from "../lib/lens-lines";
import { ONBOARDING_STORAGE_KEY, isFirstCardTransition } from "../lib/onboarding";
import { SIGNIN_CHIP_DISMISSED_KEY, isSignedIn, shouldShowSigninChip } from "../lib/signin-gate";
import {
  getSigninChipDismissed,
  hasPlayableMedia,
  mountSigninChip,
  unmountSigninChip,
} from "../lib/signin-chip";
import {
  captionNoticeText,
  captionReport,
  captionStatusDetail,
  onCaptions,
  resetCaptions,
} from "../lib/caption-status";
import type { DictEntry, LineContext, Settings, SiteAdapter, Target, Token, VocabMap } from "../types";
import { normalizeHealthCode, recordHealth, type HealthSite } from "../lib/health";
import { isWatching } from "../lib/watch-time";

/** An audio line whose speech began longer ago than this is too late for the
 * Subtitle Lens: by then the scene has moved on. It still reaches the card
 * pipeline. Covers a long realtime utterance (speech, the VAD's silence wait,
 * transcription) without admitting a line from a couple of lines back. */
const AUDIO_LENS_MAX_LAG_SEC = 7;
/** The same limit measured from when the line finished, when that is known. */
const AUDIO_LENS_MAX_LAG_AFTER_END_SEC = 4;
/** A cached line may arrive this far ahead of its moment and show at once. */
const EARLY_LINE_TOLERANCE_SEC = 0.3;
/** Further ahead than this is not a line arriving early but a stale window
 * (a seek, a long pause); drop it and let the cache poll emit it on time. */
const MAX_EARLY_HOLD_SEC = 10;
/** After kuromoji or the dictionary fails to load, wait this long before the
 * next line tries again, so a persistent failure is not refetched per line. */
const JA_RETRY_MS = 30_000;
/** Most lines the card pipeline holds while a card is up; older ones go. */
const MAX_PENDING_LINES = 40;

declare global {
  interface Window {
    __avcMainLoaded?: boolean;
    __avcNetflixVideoId?: string;
  }
}

(function main() {
  // Guard: this script can arrive twice — once via the manifest content_scripts
  // on page load, and again via chrome.scripting when Listening Mode injects it
  // into a tab that was open before the extension loaded. Wire the pipeline once.
  if (window.__avcMainLoaded) { log("main already loaded, skipping re-init"); return; }
  window.__avcMainLoaded = true;
  // Normally installed at document_start by key-shield.js; this covers a tab
  // Listening Mode injected into after the fact.
  installKeyShield();

  // Order matters: generic matches almost anything with a <video>, so it goes last.
  const adapters: SiteAdapter[] = [youtubeAdapter, netflixAdapter, genericAdapter];

  let adapter: SiteAdapter | null = null;
  let started = false;
  let initialized = false;
  let pipelineDisabled = false;
  /** null until the token read answers. While null or false nothing may start. */
  let signedIn: boolean | null = null;
  let accountGeneration = 0;
  /** The learner closed the in-page chip on this profile. */
  let signinChipDismissed = false;
  let settings: Settings | null = null;
  /** The N5 lesson Listening follows for this account, if any (loadCourse). */
  let course: CourseLesson | null = null;
  let courseLoad: Promise<void> | null = null;
  let wordStates: VocabMap = {};
  let lastLine = "";
  let lastSessionId = "";
  const targetedThisSession = new Set<string>();
  let watchInterval: ReturnType<typeof setInterval> | null = null;
  let cacheKey = "";
  let listeningActive = false;
  /** Rate-limits the "hourly card cap" notice to once per rolling window. */
  let hourlyCapNotified = false;
  /** One subtitle line processed at a time; see onLine. */
  let lineInFlight = false;
  /** Lines waiting for the card pipeline, oldest first; see onLine. */
  const pendingLines: { text: string; context?: LineContext; lensSeq: number }[] = [];
  /** Newest line the Lens was asked to show. A render still tokenizing when a
   * newer line arrives must not paint over it. */
  let lensSeq = 0;
  /** Lens renders the learner judged a word on. The automatic card for the
   * line(s) behind that render stands down: a deliberate Lens action wins. Keyed
   * by render, not by text, so the same dialogue coming round again later
   * ("わかった", "本当？") still gets its card. */
  const judgedLensSeqs = new Set<number>();
  /** Recent tokenizations, shared by the Lens and the card pipeline, which
   * both need the same line within milliseconds of each other, and filled
   * ahead of time for the next line of a subtitle track. */
  const tokenMemo = new Map<string, Token[]>();
  let initPromise: Promise<void> | null = null;
  let jaReady = false;
  let jaPromise: Promise<boolean> | null = null;
  let jaFailedAt = 0;
  /** What the page showed as the context-language subtitle, by video time, so
   * a line heard from the audio is paired with the subtitle that was on screen
   * while it was spoken — not whichever one is up when the transcript lands. */
  const contextSubs = new SubtitleHistory();
  let contextSampleTimer: ReturnType<typeof setInterval> | null = null;
  let cachePollTimer: ReturnType<typeof setInterval> | null = null;
  /** Cues already fed to onLine, so overlapping polls can never re-card a
   * line. The old single-slot "last cue" only blocked immediate repeats: a
   * poll returning [A,B,C] left the slot at C, and the next poll re-emitted A. */
  const emittedCueKeys = new CueLedger();
  /** One lookup at a time; without this, 800ms ticks stack overlapping runs
   * behind a slow network. Scoped to a generation so a hung obsolete lookup
   * cannot block polling forever after Listening restarts. */
  let cachePollInFlight: number | null = null;
  /** Invalidates async polls across stop/restart and episode-key transitions,
   * including K -> other -> K cycles that a key-only check cannot detect. */
  let cachePollGeneration = 0;
  let playbackRelayTimer: ReturnType<typeof setInterval> | null = null;
  /** One "no captions on this video" notice per video, not per caption report. */
  let captionNoticeShown = false;
  /** The end-of-episode quiz: fed every line onLine takes, offered once per episode. */
  const episodeQuiz = createEpisodeQuiz({
    getVideo: () => adapter?.getVideo() ?? null,
    sessionId: currentSessionId,
    title: currentTitle,
    active: () => signedIn === true && !pipelineDisabled && (!settings || siteEnabled(settings)),
    inCourse: () => !!course,
    direction: () => normalizeDirection(settings?.learningDirection),
    onOpen: () => overlay.hideAgent(),
  });

  /** The video the page is on right now, read live rather than from the 2s
   * session watcher. A line is processed across several awaits (word
   * extraction, target pick, stats) and the video can change under it; that
   * line belongs to the video it was spoken on, so a card or a Lens render for
   * it must not land on the next one. Same bleed as issue #125, one gate
   * further in than the dropped pending lines — and the watcher's poll is too
   * slow to catch it, since a line can finish well inside those 2 seconds. */
  function currentSessionId(): string {
    const a = adapter;
    return a ? sessionIdentity(platformForAdapter(a), studyLang()) : location.pathname;
  }

  /** The adapter this page would use, without starting it. */
  function matchAdapter(): SiteAdapter | null {
    return adapters.find((a) => a.matches()) || null;
  }

  // Adapters can start matching late (e.g. Crunchyroll's player iframe creates
  // its <video> well after document_idle), so keep looking until one matches.
  function pickAdapter(): SiteAdapter | null {
    // The account gate (#206): unresolved or signed out means no adapter, so
    // nothing on the page can start the pipeline. The 2 second poll keeps
    // calling this, and the next call after a token arrives starts it.
    if (signedIn !== true) return null;
    if (adapter) return adapter;
    adapter = matchAdapter();
    if (adapter && !started) {
      started = true;
      log("adapter chosen:", adapter.name);
      // While the player's own subtitle track drives the lines (see
      // useNetflixTracks), what the subtitle DOM shows is the same lines, late.
      adapter.start(
        (text, context) => {
          if (signedIn !== true) return;
          lastPageLineAt = Date.now();
          if (episode) { comparePageLine(text); return; }
          subsDiag.source = "page";
          onLine(text, context);
        },
        () => { if (signedIn === true && !episode) clearLensLine(); }
      );
      // Load kuromoji and the dictionary now, not on the first subtitle line:
      // lazily, the first lines of every episode waited seconds for a cold
      // dictionary load before anything could appear.
      void ensureInit();
    }
    return adapter;
  }

  /**
   * Put the chip up or take it down to match the account state.
   *
   * Called on boot, on every adapter poll (the player can appear late), and on
   * settings changes. The chip is top-frame only, so a player iframe cannot
   * mount a second one.
   */
  function syncSigninChip(): void {
    if (signedIn !== false) { unmountSigninChip(); return; }
    const siteKey = matchAdapter()?.name || "generic";
    const enabled = !(settings?.sites && settings.sites[siteKey] === false);
    const show = shouldShowSigninChip({
      signedIn: false,
      dismissed: signinChipDismissed,
      topFrame: window.top === window,
      hasPlayer: hasPlayableMedia(),
      siteEnabled: enabled,
    });
    if (show) mountSigninChip();
    else unmountSigninChip();
  }

  /** Tear down everything a signed-out page must not keep running. */
  function stopSignedOutPipeline(): void {
    unmountSigninChip();
    listeningActive = false;
    stopCachePolling();
    stopPlaybackRelay();
    stopTimeline();
    if (watchInterval) clearInterval(watchInterval);
    watchInterval = null;
    cancelPacedLens();
    lensSeq++;
    hideLens();
    overlay.hideAgent();
    episodeQuiz.stop();
    pendingLines.length = 0;
    judgedLensSeqs.clear();
  }

  /**
   * Read the token before anything else runs.
   *
   * A storage error means signed out. That is the safe direction: a failed
   * read must never unlock the pipeline.
   */
  async function readAccountState(): Promise<void> {
    const accountAtRead = signedIn;
    let token = "";
    try {
      token = await storage.getSyncToken();
    } catch {
      token = "";
    }
    try {
      settings = await storage.getSettings();
    } catch {
      // Keep whatever settings we have; the gate itself only needs the token.
    }
    // A token transition that arrived while settings were loading is newer
    // than this read. Never restore the stale sign-in state over it.
    if (signedIn === accountAtRead) signedIn = isSignedIn(token);
    signinChipDismissed = signedIn ? false : await getSigninChipDismissed();
    syncSigninChip();
  }

  function ensureInit(): Promise<void> {
    if (initialized || pipelineDisabled) return Promise.resolve();
    // One load, however many callers: the Lens and the card pipeline both ask
    // on the first line, and two concurrent inits would load everything twice.
    if (!initPromise) initPromise = runInit().finally(() => { initPromise = null; });
    return initPromise;
  }

  async function runInit(): Promise<void> {
    try {
      settings = await storage.getSettings();
      setAdapterDirection(normalizeDirection(settings.learningDirection));
      wordStates = await storage.getVocab();
      initialized = true;
      if (signedIn === true) startWatchInterval();
    } catch (err) {
      pipelineDisabled = true;
      warn("pipeline init failed:", err);
      return;
    }
    // Japanese path needs kuromoji + JMdict; English path tokenizes locally.
    if (normalizeDirection(settings.learningDirection) === "en-ja") await ensureJa();
  }

  /**
   * kuromoji and the dictionary, loaded on demand and retried after a failure.
   *
   * These used to load only at init, and only if the learner was studying
   * Japanese at that moment: switching direction mid-tab left the Lens and the
   * cards dead until a reload, and one failed kuromoji load disabled the whole
   * pipeline for the tab although both loaders were written to be retried.
   */
  function ensureJa(): Promise<boolean> {
    if (jaReady) return Promise.resolve(true);
    if (jaPromise) return jaPromise;
    if (Date.now() - jaFailedAt < JA_RETRY_MS) return Promise.resolve(false);
    jaPromise = (async () => {
      try {
        await tokenizer.init();
        const data = await dict.load();
        const entries = Object.keys(data).length;
        if (!entries) throw new Error("dictionary is empty");
        log("dictionary loaded:", entries, "entries");
        jaReady = true;
      } catch (err) {
        jaFailedAt = Date.now();
        warn("japanese resources failed to load, will retry:", err);
      } finally {
        jaPromise = null;
      }
      return jaReady;
    })();
    return jaPromise;
  }

  function platformForAdapter(a: SiteAdapter): PlatformId {
    if (a.name === "youtube") return "youtube";
    if (a.name === "netflix") return "netflix";
    if (location.hostname.endsWith("crunchyroll.com")) return "crunchyroll";
    return "generic";
  }

  function studyLang(): "ja" | "en" {
    return audioLang(normalizeDirection(settings?.learningDirection));
  }

  function refreshCacheKey(): void {
    const a = pickAdapter();
    if (!a) return;
    const video = a.getVideo();
    const preferred = studyLang();
    const result = deriveCacheKey(platformForAdapter(a), video, preferred);
    // Shared cache for the language we're studying (JA or EN).
    const next = result && result.audioLang === preferred ? result.key : "";
    if (next !== cacheKey) {
      // Timestamp/text pairs repeat from zero across episodes. Clear before
      // publishing the new key so an opening cue cannot hit the old ledger.
      cachePollGeneration += 1;
      emittedCueKeys.clear();
      cacheKey = next;
      chrome.runtime.sendMessage({ type: "avc-update-cache-key", key: cacheKey }).catch(() => {});
    }
  }

  async function pollCacheHit(): Promise<void> {
    if (!listeningActive || !cacheKey) return;
    const a = pickAdapter();
    const video = a?.getVideo();
    if (!video || video.paused) return;
    const requestedKey = cacheKey;
    const generation = cachePollGeneration;
    if (cachePollInFlight === generation) return;
    const stale = (): boolean =>
      !listeningActive || cachePollGeneration !== generation || cacheKey !== requestedKey;
    cachePollInFlight = generation;
    try {
      settings = await storage.getSettings();
      if (stale()) return;
      const syncToken = await storage.getSyncToken();
      if (!syncToken || stale()) return;

      const t = video.currentTime;
      // Narrow window: the default 8s window returned the NEXT eight seconds
      // of dialogue, so cards popped for lines the learner hadn't heard yet.
      const result = await lookupTranscript(syncToken, requestedKey, t, 2);
      // A key change or stop/restart clears the cue ledger while this request is
      // in flight. Never let the old response refill it or emit stale dialogue.
      if (stale()) return;
      if (!result.hit || !result.segments.length) return;
      for (const seg of result.segments) {
        if (stale()) return;
        if (seg.start > t) continue; // still in the future \u2014 don't spoil it
        const key = `${seg.start}:${seg.text}`;
        if (!emittedCueKeys.remember(key)) continue;
        const lang = studyLang();
        if (lang === "ja" && !/[\u3040-\u30FF\u4E00-\u9FFF]/.test(seg.text)) continue;
        if (lang === "en" && !/[A-Za-z]{2,}/.test(seg.text)) continue;
        const en = a ? contextForAudio(a, seg.start) : "";
        onLine(seg.text, { en, fromAudio: true }, { lens: audioLineIsCurrent(video, seg.start, seg.end) });
      }
    } catch (err) {
      warn("cache poll failed:", err);
    } finally {
      // A stale request must never unlock a newer generation's active poll.
      if (cachePollInFlight === generation) cachePollInFlight = null;
    }
  }

  function startCachePolling(): void {
    if (cachePollTimer) return;
    cachePollGeneration += 1;
    refreshCacheKey();
    cachePollTimer = setInterval(() => {
      pollCacheHit().catch((err) => warn("cache poll error:", err));
    }, 800);
  }

  function stopCachePolling(): void {
    cachePollGeneration += 1;
    if (cachePollTimer) clearInterval(cachePollTimer);
    cachePollTimer = null;
    emittedCueKeys.clear();
  }

  /** Sample the on-screen context subtitle while Listening Mode is on. */
  function startContextSampling(): void {
    if (contextSampleTimer) return;
    contextSubs.clear();
    const sample = (): void => {
      const a = adapter;
      const video = a?.getVideo();
      if (!a || !video) return;
      contextSubs.record(video.currentTime, a.getVisibleText());
    };
    // Now, not 200ms from now: a line heard at the very start of the session
    // would otherwise predate the history and fall back to "on screen now".
    sample();
    contextSampleTimer = setInterval(sample, 200);
  }

  function stopContextSampling(): void {
    if (contextSampleTimer) clearInterval(contextSampleTimer);
    contextSampleTimer = null;
    contextSubs.clear();
  }

  /** The context subtitle for a line heard from the audio at `start` (video
   * seconds), or what is on screen now when the start is unknown. */
  function contextForAudio(a: SiteAdapter, start: number | undefined): string {
    let text = a.getVisibleText();
    if (typeof start === "number") {
      const at = contextSubs.textAt(start);
      if (at !== null) text = at;
    }
    // The page's subtitle is only a translation when it is in the other
    // language. With Japanese subtitles on (Netflix in Japan), it is the same
    // line again, and showing it as "the English" helped nobody.
    return text && matchesTargetScript(text, normalizeDirection(settings?.learningDirection)) ? "" : text;
  }

  /**
   * Whether a line heard from the audio is still current enough to mirror.
   *
   * A transcript lands seconds after the words were spoken — a realtime
   * utterance once the speaker stops, a cached chunk once the whole chunk is
   * back. The Lens is a subtitle: showing a line from a scene that has already
   * passed is worse than showing none, so late ones go to the card pipeline
   * only.
   */
  function audioLineIsCurrent(
    video: HTMLVideoElement | null,
    start: number | undefined,
    end?: number
  ): boolean {
    if (!video) return true;
    // Time since the line finished is the honest measure: a long line that
    // ended a moment ago is current, however long ago it began.
    if (typeof end === "number") return video.currentTime - end < AUDIO_LENS_MAX_LAG_AFTER_END_SEC;
    if (typeof start === "number") return video.currentTime - start < AUDIO_LENS_MAX_LAG_SEC;
    return true;
  }

  function startPlaybackRelay(): void {
    if (playbackRelayTimer) return;
    startContextSampling();
    playbackRelayTimer = setInterval(() => {
      if (!listeningActive) return;
      const video = adapter?.getVideo();
      if (!video) return;
      chrome.runtime.sendMessage({
        type: "avc-playback-time",
        time: video.currentTime,
        paused: video.paused
      }).catch(() => {});
    }, 500);
  }

  function stopPlaybackRelay(): void {
    if (playbackRelayTimer) clearInterval(playbackRelayTimer);
    playbackRelayTimer = null;
    stopContextSampling();
  }

  function startWatchInterval(): void {
    if (watchInterval) return;
    watchInterval = setInterval(async () => {
      if (!isWatching(adapter && adapter.getVideo(), document)) return;
      await storage.recordWatchTick();
    }, 60000);
  }

  let lastContextTitle = "";

  function lensOn(s: Settings): boolean {
    return normalizeDirection(s.learningDirection) === "en-ja" && s.subLens !== false;
  }

  /** How dual subtitles write the Japanese: the course's script while
   * following a lesson, otherwise the learner's display setting. */
  function lensScript(s: Settings): SubScript {
    if (course) return course.script;
    return s.displayScript === "kana" ? "kana" : s.displayScript === "kanji" ? "kanji" : "romaji";
  }

  /** Which site a health row belongs to (Crunchyroll runs the generic adapter). */
  function healthSite(): HealthSite {
    const h = location.hostname;
    if (h.endsWith("netflix.com")) return "netflix";
    if (h.endsWith("youtube.com")) return "youtube";
    if (h.endsWith("crunchyroll.com")) return "crunchyroll";
    return "generic";
  }

  /**
   * Ask the worker for English, and say so when it fails. The reason used to
   * stop at `lastError`, where nobody saw it; each failure is now a health row
   * (lib/health). A worker that does not answer is reported as itself
   * ("bg_no_receiver", "bg_context_invalidated") instead of looking like the
   * network.
   */
  function askEnglish<T extends { ok: boolean; error?: string }>(type: string, payload: unknown): Promise<T | undefined> {
    return (chrome.runtime.sendMessage({ type, payload }) as Promise<T | undefined>).then(
      (res) => {
        if (!res?.ok) void recordHealth("subs_english_failed", res?.error ?? "no_response", healthSite());
        return res;
      },
      (err: unknown) => {
        const code = "bg_" + normalizeHealthCode(err);
        void recordHealth("subs_english_failed", code, healthSite());
        return { ok: false, error: code } as T;
      }
    );
  }

  /** English for lines the page has no English for (see subs-client). */
  const subs = new SubTranslator((payload) => askEnglish<SubResponse>("avc-translate", payload));

  /**
   * The dual-subtitles watchdog. Every known failure above has a reason; this
   * catches the ones without one: a video where the Lens has shown a dozen
   * lines and not one of them got English. Once per video.
   */
  const ENGLISH_WATCH_LINES = 12;
  const englishWatch = { session: "", lines: 0, english: 0, reported: false };
  function watchEnglish(sessionId: string, line: boolean, gotEnglish: boolean): void {
    if (englishWatch.session !== sessionId) Object.assign(englishWatch, { session: sessionId, lines: 0, english: 0, reported: false });
    if (line) englishWatch.lines++;
    if (gotEnglish) englishWatch.english++;
    if (englishWatch.reported || englishWatch.english > 0 || englishWatch.lines < ENGLISH_WATCH_LINES) return;
    englishWatch.reported = true;
    const why = episode?.lastError ?? subs.lastError ?? "none";
    void recordHealth("subs_english_missing", `${subsDiag.source}_${subsDiag.english}_${why}`, healthSite());
  }
  /** Whether the page has been supplying English lines, so a line heard ahead
   * of its moment is only translated early when it will need it. */
  let pageHasEnglish = false;
  let subsNoticeShown = false;

  function explainMissingEnglish(): void {
    if (subsNoticeShown || !subs.lastError) return;
    const text = /quota/.test(subs.lastError)
      ? "English subtitles are paused: this month's limit is used up. Romaji keeps working."
      : /not_linked|unauthorized/.test(subs.lastError)
        ? "Sign in to AnimeVocab to get English under the romaji."
        // Anything else used to say nothing at all, which is how a broken
        // install looked like a product with no English.
        : "English subtitles aren't loading right now. Romaji keeps working; if it lasts, reload this tab.";
    subsNoticeShown = true;
    overlay.showToast(text, "info");
  }

  /** Start translating a line now so its English is ready when it is shown. */
  async function prefetchEnglish(line: string, a: SiteAdapter): Promise<void> {
    // English already on the page (now, or in what has been sampled) will be
    // shown with the line; translating ahead would spend a line for nothing.
    if (pageHasEnglish || hasEnglish(a.getVisibleText()) || contextSubs.some(hasEnglish)) return;
    if (!(await ensureJa())) return;
    subs.translate(line, await tokenizer.tokenize(line), currentTitle()).catch(() => {});
  }

  function siteEnabled(s: Settings): boolean {
    const siteKey = adapter ? adapter.name : "generic";
    return !(s.sites && s.sites[siteKey] === false);
  }

  async function tokenizeJa(text: string): Promise<Token[]> {
    const hit = tokenMemo.get(text);
    if (hit) return hit;
    const tokens = await tokenizer.tokenize(text);
    tokenMemo.set(text, tokens);
    if (tokenMemo.size > 64) tokenMemo.delete(tokenMemo.keys().next().value as string);
    return tokens;
  }

  function countProgress(vocab: VocabMap): number {
    let n = 0;
    for (const rec of Object.values(vocab)) {
      if (rec.state === "known" || rec.state === "learning") n++;
    }
    return n;
  }

  function prefetchAnimeContext(title: string | null): void {
    if (signedIn !== true) return;
    if (!title || title === lastContextTitle) return;
    lastContextTitle = title;
    void requestAnimeContext(title);
  }

  async function refreshState(): Promise<void> {
    settings = await storage.getSettings();
    setAdapterDirection(normalizeDirection(settings.learningDirection));
    wordStates = await storage.getVocab();
  }

  async function handleCard(
    target: Target,
    sentence: string,
    tokens: Token[],
    context?: LineContext,
    shouldCancel?: () => boolean
  ): Promise<void> {
    const video = adapter ? adapter.getVideo() : null;

    settings = await storage.getSettings();
    if (shouldCancel?.()) return;
    const rawMode = settings!.pauseMode as string;
    const mode: Settings["pauseMode"] = rawMode === "notify" ? "copilot" : settings!.pauseMode;

    const meta = {
      reading: target.entry.reading,
      gloss: target.entry.glosses[0] || "",
      level: target.entry.level,
      freqRank: target.entry.freqRank
    };

    const title = currentTitle();
    prefetchAnimeContext(title);

    const direction = normalizeDirection(settings!.learningDirection);
    const cardOptions: overlay.AgentPanelOptions = {
      interaction: mode === "pause" ? "focus" : "ambient",
      autoResumeSec: settings!.autoResumeSec,
      displayScript: settings!.displayScript || "romaji",
      autoSpeak: settings!.autoSpeak !== false,
      contextEn: context?.en || "",
      fromAudio: !!context?.fromAudio,
      tokens,
      targetIndex: tokens.indexOf(target.token),
      title,
      animeContext: peekAnimeContext(title),
      learnerLevel: settings!.targetLevel,
      wordsKnown: countProgress(wordStates),
      learningDirection: direction,
    };

    if (shouldCancel?.()) return;
    targetedThisSession.add(target.token.base);
    // Mount the card synchronously before recording it as shown. This closes
    // the last cancellation window where a Lens click could prevent the card
    // from appearing after its shown-count and cooldown timestamp were saved.
    const judgmentPromise = overlay.showAgentPanel(target, sentence, video, cardOptions);
    await storage.recordCardShown(target.token.base);
    const judgment = await judgmentPromise;

    if (judgment && judgment !== "dismiss") {
      const source = {
        title: currentTitle(),
        line: sentence,
        en: context?.en || null
      };
      await storage.judgeWord(target.token.base, judgment, meta, source);
      await refreshState();
    }
  }

  // Best-effort anime/video title from the page, with the site's own suffix
  // stripped. Good enough to attribute a learned word to what you were watching.
  function currentTitle(): string | null {
    const raw = (document.title || "").trim();
    if (!raw) return null;
    const cleaned = raw
      .replace(/\s*[-|·—]\s*(YouTube|Netflix|Crunchyroll).*$/i, "")
      .replace(/^\(\d+\)\s*/, "") // YouTube unread-count prefix like "(3) "
      .replace(/^Watch\s+/i, "") // Crunchyroll "Watch <title>"
      .trim();
    const candidate = cleaned || raw;
    // A bare site name (e.g. Netflix sets document.title to just "Netflix"
    // during playback) is useless context — better to store no title than that.
    if (/^(youtube|netflix|crunchyroll)$/i.test(candidate)) return null;
    return candidate;
  }

  /**
   * Mirror a subtitle line in the Subtitle Lens, now.
   *
   * This used to happen inside the card pipeline below, which holds a line for
   * a word-picking round-trip and then for the card's whole lifetime — up to
   * 45 seconds. Every line spoken meanwhile queued behind it, so the Lens sat
   * on a line from scenes ago and caught up only when the card closed. The Lens
   * needs nothing but a local tokenization, so it runs on its own, newest line
   * wins, and the cards keep their one-at-a-time pacing.
   */
  async function renderLens(line: string, context?: LineContext, groupSeq?: number): Promise<void> {
    const seq = ++lensSeq;
    const sessionId = currentSessionId();
    const cue = context?.cue;
    // A track line whose time is already up (a very short cue) is not drawn late.
    const stale = (): boolean =>
      signedIn !== true || seq !== lensSeq || currentSessionId() !== sessionId || (cue !== undefined && cue !== timelineCue);
    const current = settings || (await storage.getSettings());
    if (stale()) return;
    if (!siteEnabled(current) || !lensOn(current)) {
      hideLens();
      return;
    }
    await ensureInit();
    if (!initialized || stale()) return;
    if (!(await ensureJa()) || stale()) return;
    const tokens = await tokenizeJa(line);
    if (stale() || !tokens.length) return;
    const en = context?.en || "";
    pageHasEnglish = !!en;
    const script = lensScript(current);
    const fromEpisode = cue !== undefined ? episode : null;
    // Whatever order the tracks and the settings arrived in.
    if (fromEpisode) syncNativeSubs(current);
    watchEnglish(sessionId, true, !!en);
    showLensLine(line, en, tokens, wordStates, {
      script,
      readings: fromEpisode ? glossaryReadings(tokens, fromEpisode.glossary) : undefined,
      peekPause: current.subLensPeek !== false,
      getVideo: () => (adapter ? adapter.getVideo() : null),
      getTitle: currentTitle,
      onJudgeStart: () => {
        // A piece of a paced utterance speaks for the whole utterance.
        judgedLensSeqs.add(groupSeq ?? seq);
        if (judgedLensSeqs.size > MAX_PENDING_LINES) {
          const oldest = judgedLensSeqs.values().next().value;
          if (oldest !== undefined) judgedLensSeqs.delete(oldest);
        }
        // A deliberate Lens action wins over an automatic card, including one
        // that opened while the user was hovering.
        overlay.dismissAgent();
      },
      onJudged: () => { void refreshState(); },
    });
    if (en) return;
    if (fromEpisode && cue !== undefined) {
      // The English track says nothing here (a song, a sign): neither do we.
      if (fromEpisode.source === "track") return;
      const ahead = await fromEpisode.whenEnglish(cue);
      if (stale()) return;
      if (ahead !== null) {
        if (ahead) updateLensLine(line, { en: ahead });
        watchEnglish(sessionId, false, !!ahead);
        return;
      }
      if (fromEpisode.lastError && /quota|not_linked|unauthorized/.test(fromEpisode.lastError)) {
        subs.lastError = fromEpisode.lastError;
        explainMissingEnglish();
        return;
      }
      // Its chunk failed: this one line on its own.
    }
    const translated = await subs.translate(line, tokens, currentTitle());
    if (stale()) return;
    updateLensLine(line, translated ?? {});
    watchEnglish(sessionId, false, !!translated?.en);
    if (!translated) explainMissingEnglish();
  }

  /** The paced Lens run in progress, if any (see showPacedLens). */
  let lensChain = 0;

  function cancelPacedLens(): void {
    lensChain += 1;
  }

  /**
   * Show a heard utterance in the Lens a subtitle-sized piece at a time.
   *
   * The whole utterance used to go up at once, a wall of text for any long
   * line (lib/lens-lines). Each piece stays up about as long as it takes to
   * read; a newer line, a new video or the Lens going away ends the run.
   * Returns the Lens sequence number of the first piece, which stands for the
   * whole utterance.
   */
  function showPacedLens(text: string, context: LineContext): number {
    const pieces = splitForLens(text, studyLang());
    if (!pieces.length) return -1;
    cancelPacedLens();
    const chain = lensChain;
    const sessionId = currentSessionId();
    const lang = studyLang();
    let groupSeq = -1;
    const step = (i: number): void => {
      if (chain !== lensChain || currentSessionId() !== sessionId) return;
      renderLens(pieces[i], context, i === 0 ? undefined : groupSeq).catch((err) => warn("sub-lens render failed:", err));
      if (i === 0) groupSeq = lensSeq;
      if (i + 1 < pieces.length) setTimeout(() => step(i + 1), lensPieceDelayMs(pieces[i], lang));
    };
    step(0);
    return groupSeq;
  }

  /**
   * Subtitle lines arrive faster than a line takes to process, and processing
   * now makes background round-trips (word extraction, word picking) before it
   * decides anything. Left unserialized, several lines could each clear the
   * `overlay.isOpen()` check while the others were awaiting, each spend quota,
   * and then each replace the previous card — `presentWord()` dismisses whatever
   * is up. So: one line in flight at a time.
   *
   * Every line is still counted. They wait in order and each one reaches
   * `recordSeen`, so the sentences of one utterance, or of one cached chunk,
   * all register as exposure. Only the card is newest-wins: a line with a newer
   * one already waiting behind it does not pick a word (see processLine), since
   * its moment on screen has passed.
   *
   * `lensSeq` ties the line to the Lens render that showed it, or -1.
   * Returns immediately: nothing a caller does next should wait on a card.
   */
  function onLine(
    text: string,
    context?: LineContext,
    opts: { lens?: boolean; lensSeq?: number } = {}
  ): void {
    if (signedIn !== true || pipelineDisabled) return;
    const line = text.replace(/\s+/g, " ").trim();
    if (!line) return;
    void hearCourseWords(line).catch((err) => warn("course matching failed:", err));
    let seq = opts.lensSeq ?? -1;
    episodeQuiz.noteLine(line, context?.en);
    if (opts.lens !== false) {
      cancelPacedLens();
      renderLens(line, context).catch((err) => warn("sub-lens render failed:", err));
      seq = lensSeq; // renderLens claims its sequence number synchronously
    }
    pendingLines.push({ text: line, context, lensSeq: seq });
    // Bounded: a card can hold the pipeline for most of a minute.
    if (pendingLines.length > MAX_PENDING_LINES) pendingLines.splice(0, pendingLines.length - MAX_PENDING_LINES);
    if (!lineInFlight) void drainLines();
  }

  async function drainLines(): Promise<void> {
    lineInFlight = true;
    try {
      let next: (typeof pendingLines)[number] | undefined;
      while ((next = pendingLines.shift())) {
        try {
          await processLine(next.text, next.context, next.lensSeq);
        } catch (err) {
          warn("line processing failed:", err);
        }
      }
    } finally {
      lineInFlight = false;
    }
  }

  async function processLine(text: string, context?: LineContext, lineLensSeq = -1): Promise<void> {
    // Read once: every `staleSession()` below asks whether the video has changed
    // since this line was spoken, not since the last await.
    const lineSessionId = currentSessionId();
    const staleSession = (): boolean => {
      if (signedIn !== true) return true;
      if (currentSessionId() === lineSessionId) return false;
      log("dropped line from the previous video:", text.slice(0, 40));
      return true;
    };

    settings = await storage.getSettings();
    if (staleSession()) return;
    if (!siteEnabled(settings)) return;

    const direction = normalizeDirection(settings.learningDirection);
    setAdapterDirection(direction);
    const lensEnabled = lensOn(settings);
    // With both the Lens and automatic cards off there is nothing to feed, not
    // even exposure counts — the learner asked for a quiet screen.
    if (settings.pauseMode === "off" && !lensEnabled) return;

    await ensureInit();
    if (!initialized) return;

    const normalized = text.replace(/\s+/g, " ").trim();
    if (normalized === lastLine) return;
    lastLine = normalized;

    let tokens: Token[];
    let dictOverlay: Record<string, DictEntry> | null = null;
    const lensJudged = (): boolean => lineLensSeq >= 0 && judgedLensSeqs.has(lineLensSeq);

    if (direction === "ja-en") {
      tokens = tokenizeEnglish(normalized);
      const extracted = await requestExtractWords({
        line: normalized,
        direction,
        learnerLevel: settings.targetLevel,
        title: currentTitle(),
      });
      if (!extracted.ok && extracted.error === "auto_quota_exhausted") {
        void overlay.reportLimitReached("auto");
      }
      if (extracted.ok && extracted.words?.length) {
        dictOverlay = overlayFromExtract(extracted.words);
        for (const w of extracted.words) {
          const base = w.word.trim().toLowerCase();
          if (!base || tokens.some((t) => t.base === base)) continue;
          tokens.push({
            surface: w.word,
            base,
            reading: w.reading || "",
            pos: "CONTENT",
            pos1: "english",
          });
        }
      }
    } else {
      if (!(await ensureJa())) return;
      // The Lens (renderLens) mirrored this line already, off the same memo.
      tokens = await tokenizeJa(normalized);
    }

    if (staleSession()) return;

    await storage.recordSeen(tokens, wordStates, targetedThisSession, direction, dictOverlay);
    wordStates = await storage.getVocab();
    if (lensJudged() || staleSession()) return;
    if (settings.pauseMode === "off") return;
    // Newest wins for cards. Checked here, before the word pick, and not after
    // it: lines arrive faster than a pick round-trips, and re-checking there
    // would mean no card ever shows.
    if (pendingLines.length) {
      log("no card for a line with a newer one waiting:", normalized.slice(0, 40));
      return;
    }
    if (overlay.isClosedByUser()) return; // they closed the copilot; cards live in it

    if (overlay.isOpen()) {
      log("skipped line (word card still open):", normalized.slice(0, 40));
      return;
    }
    // A new card resets the copilot chat to its word. Never mid-conversation.
    if (overlay.isChatEngaged()) {
      log("skipped line (learner is chatting with the copilot):", normalized.slice(0, 40));
      return;
    }

    const target = await pickTargetSmart(
      tokens,
      wordStates,
      settings,
      targetedThisSession,
      normalized,
      currentTitle(),
      dictOverlay
    );
    if (lensJudged() || staleSession()) return;
    if (!target) { log("no target word in:", normalized); return; }

    // pickTargetSmart just awaited a network round-trip; a card may have opened
    // in the meantime (a review can be triggered from the panel), or the
    // learner may have started typing to the copilot. Re-check rather than
    // trusting the read from before the await.
    if (overlay.isOpen() || overlay.isChatEngaged()) {
      log("skipped line (card opened or chat started while picking):", normalized.slice(0, 40));
      return;
    }

    const stats = await storage.getStats();
    if (lensJudged() || staleSession()) return;
    const now = Date.now();
    const cardTimestamps = stats.cardTimestamps || [];

    if (!target.isReview) {
      const lastCard = cardTimestamps.length ? cardTimestamps[cardTimestamps.length - 1] : 0;
      if (now - lastCard < settings.cooldownSec * 1000) {
        log(`target "${target.token.base}" held back by cooldown (${settings.cooldownSec}s)`);
        return;
      }
      if (cardTimestamps.length >= settings.maxCardsPerHour) {
        log("hourly card cap reached");
        // This is a pacing *setting*, not a plan limit — but from the couch it
        // looks identical to the extension having died, so say so once per
        // hourly window and point at the knob that changes it.
        if (!hourlyCapNotified) {
          hourlyCapNotified = true;
          overlay.showToast(
            `Paused new words — you've hit your ${settings.maxCardsPerHour}/hour card limit. ` +
              `Reviews still appear. Raise it in Settings → Max cards per hour.`,
            "info"
          );
          // Re-arm once the oldest timestamp ages out of the rolling hour.
          const oldest = cardTimestamps[0] ?? now;
          setTimeout(() => { hourlyCapNotified = false; }, Math.max(60e3, oldest + 3600e3 - now));
        }
        return;
      }
    }
    log("showing card for:", target.token.base);

    // Awaited, so the in-flight gate covers the card's whole lifetime — not just
    // up to the moment it mounts. Previously this was fire-and-forget, leaving a
    // window where the next line was already picking a word before the card had
    // rendered and `overlay.isOpen()` could see it.
    await handleCard(target, normalized, tokens, context, () => lensJudged() || staleSession()).catch((err) => {
      warn("handleCard failed:", err);
      overlay.dismissAgent();
    });
  }

  // ---- The player's own subtitle tracks (Netflix) ---------------------------

  /** The episode's lines from the player's tracks (see netflix-main). While
   * set, they drive dual subtitles, cards and the course on the video's own
   * clock, instead of the subtitle DOM or the audio. */
  let episode: EpisodeSubs | null = null;
  let episodeId = "";
  /** The track cue on screen now, or -1. */
  let timelineCue = -1;
  /** Netflix's player clock minus the <video> element's, in seconds. Zero
   * unless the element's timeline also counts ad breaks; the subtitles are
   * timed against the player's (content) clock. */
  let netflixOffset = 0;
  const offsetSamples: number[] = [];
  /** The player's clock stood still while the video ran: an ad break. */
  let netflixAdBreak = false;
  let lastClock: { playerSec: number; videoSec: number } | null = null;
  /** When the page's own subtitles last gave us a line. */
  let lastPageLineAt = 0;
  /** What drives dual subtitles on this video, for the popup. */
  const subsDiag = {
    source: "none" as "track" | "page" | "audio" | "none",
    jaLines: 0,
    english: "none" as "netflix" | "translated" | "none",
    offsetMs: 0,
    adBreak: false,
    /** Netflix's own on-screen line against the track line we showed. */
    pageChecked: 0,
    pageMatched: 0,
    lastMismatch: "",
  };

  function onNetflixClock(d: { movieId?: unknown; playerSec?: unknown; videoSec?: unknown }): void {
    if (typeof d.playerSec !== "number" || typeof d.videoSec !== "number" || d.movieId !== netflixId()) return;
    const prev = lastClock;
    lastClock = { playerSec: d.playerSec, videoSec: d.videoSec };
    if (prev && d.videoSec - prev.videoSec > 0.4 && Math.abs(d.playerSec - prev.playerSec) < 0.05) {
      netflixAdBreak = true;
      subsDiag.adBreak = true;
      return;
    }
    netflixAdBreak = false;
    offsetSamples.push(d.playerSec - d.videoSec);
    if (offsetSamples.length > 7) offsetSamples.shift();
    const sorted = [...offsetSamples].sort((x, y) => x - y);
    const median = sorted[sorted.length >> 1];
    netflixOffset = Math.abs(median) < 0.08 ? 0 : median;
    subsDiag.offsetMs = Math.round(netflixOffset * 1000);
  }

  /** The player's line on screen, held against ours: how in sync we are. */
  function comparePageLine(text: string): void {
    const ep = episode;
    if (!ep || timelineCue < 0) return;
    const flat = (s: string) => s.replace(/[\s　]/g, "");
    const page = flat(text);
    if (!page) return;
    subsDiag.pageChecked++;
    const near = [timelineCue - 1, timelineCue, timelineCue + 1].map((i) => ep.cues[i]?.text ?? "");
    if (near.some((c) => flat(c) === page || (c && (flat(c).includes(page) || page.includes(flat(c)))))) subsDiag.pageMatched++;
    else subsDiag.lastMismatch = `page "${text.slice(0, 30)}" vs ours "${(ep.cues[timelineCue]?.text ?? "").slice(0, 30)}"`;
  }
  let timelineFrame = 0;
  /** A line goes up this early, so it is drawn on the frame it starts. */
  const TIMELINE_LEAD_SEC = 0.05;

  function netflixId(): string {
    return location.pathname.match(/\/watch\/(\d+)/)?.[1] || window.__avcNetflixVideoId || "";
  }

  /** The page script may have the tracks already: ask for them. */
  function requestNetflixTracks(): void {
    if (signedIn !== true) return;
    if (!location.hostname.endsWith("netflix.com")) return;
    const movieId = netflixId();
    if (movieId) window.postMessage({ source: "avc-content", type: "avc-netflix-timedtext-request", movieId }, location.origin);
  }

  function useNetflixTracks(data: { movieId?: unknown; ja?: { text?: unknown } | null; en?: { text?: unknown } | null }): void {
    if (signedIn !== true) return;
    if (typeof data.movieId !== "string" || data.movieId !== netflixId()) return;
    // The same video again: only Netflix's English arriving after the
    // Japanese is news (it replaces the translation).
    const upgrade = data.movieId === episodeId && episode?.source === "translation" && typeof data.en?.text === "string";
    if (data.movieId === episodeId && !upgrade) return;
    if (typeof data.ja?.text !== "string") return;
    const ja = parseTimedText(data.ja.text);
    if (ja.length < 5) return;
    const en = typeof data.en?.text === "string" ? parseTimedText(data.en.text) : null;
    episode?.stop();
    episodeId = data.movieId;
    const ep = new EpisodeSubs(ja, en && en.length >= 5 ? en : null, currentTitle(), (payload) =>
      askEnglish<BatchResponse>("avc-translate-batch", payload)
    );
    episode = ep;
    const video = adapter?.getVideo();
    ep.translateFrom(video ? cueAt(ep.cues, video.currentTime + netflixOffset) : 0);
    subsDiag.source = "track";
    subsDiag.jaLines = ja.length;
    subsDiag.english = ep.source === "track" ? "netflix" : "translated";
    subsDiag.pageChecked = subsDiag.pageMatched = 0;
    subsDiag.lastMismatch = "";
    timelineCue = -1;
    startTimeline();
    syncNativeSubs();
    if (upgrade) return;
    // The tracks can arrive with the page, before any line has loaded the
    // settings; hiding Netflix's own subtitles waits on them.
    if (!settings) {
      void storage.getSettings().then((s) => {
        if (!settings) settings = s;
        syncNativeSubs();
      }).catch(() => {});
    }
    log(`netflix tracks: ${ja.length} Japanese lines, English ${ep.source === "track" ? "from Netflix" : "translated ahead"}`);
    overlay.showToast(
      ep.source === "track"
        ? "Dual subtitles: Netflix's Japanese and English tracks, on the video's own timing."
        : "Dual subtitles: Netflix's Japanese track, with this episode's English translated ahead of time.",
      "info"
    );
  }

  /** Each frame, put up the cue the video is at. */
  function startTimeline(): void {
    cancelAnimationFrame(timelineFrame);
    const tick = (): void => {
      timelineFrame = requestAnimationFrame(tick);
      const ep = episode;
      const video = adapter?.getVideo();
      if (!ep || !video) return;
      // During an ad break the player's clock stands still: no subtitles.
      const i = netflixAdBreak ? -1 : cueAt(ep.cues, video.currentTime + netflixOffset + TIMELINE_LEAD_SEC);
      if (i === timelineCue) return;
      // A seek: translate from where the learner landed.
      if (Math.abs(i - timelineCue) > 2) ep.translateFrom(i);
      timelineCue = i;
      if (i < 0) {
        endLensLine();
        return;
      }
      onLine(ep.cues[i].text, { en: ep.englishAt(i) ?? "", cue: i });
      const next = ep.cues[i + 1];
      if (next && jaReady) void tokenizeJa(next.text);
    };
    timelineFrame = requestAnimationFrame(tick);
  }

  function stopTimeline(): void {
    cancelAnimationFrame(timelineFrame);
    timelineFrame = 0;
    episode?.stop();
    episode = null;
    episodeId = "";
    timelineCue = -1;
    syncNativeSubs();
  }

  /** With the track driving dual subtitles, the player's own subtitles are
   * the same lines twice: hide them and sit where they were. */
  function syncNativeSubs(known: Settings | null = settings): void {
    const hide = !!episode && !!known && lensOn(known) && siteEnabled(known);
    let style = document.getElementById("avc-hide-native-subs");
    if (hide && !style) {
      style = document.createElement("style");
      style.id = "avc-hide-native-subs";
      style.textContent = ".player-timedtext { opacity: 0 !important; }";
      document.documentElement.append(style);
    }
    if (!hide) style?.remove();
    setLensBaseline(hide ? 0.9 : 0.76);
  }

  /**
   * Ask which N5 lesson, if any, Listening follows for this account. The
   * lesson lives on animevocab.com; the background keeps a short-lived copy.
   * Only Japanese learners follow one.
   */
  function loadCourse(refresh = false): Promise<void> {
    const generation = accountGeneration;
    const run = (async () => {
      if (signedIn !== true) { course = null; courseLoad = null; return; }
      let next: CourseLesson | null = null;
      try {
        const res = (await chrome.runtime.sendMessage({ type: "avc-n5-lesson", refresh })) as { ok?: boolean; error?: string; lesson?: CourseLesson | null } | undefined;
        next = res?.ok ? res.lesson ?? null : null;
        // "No course" is ok:true with a null lesson; this is a failure.
        if (!res?.ok) void recordHealth("course_load_failed", res?.error ?? "no_response", healthSite());
      } catch (err) {
        void recordHealth("course_load_failed", "bg_" + normalizeHealthCode(err), healthSite());
        next = course; // background asleep or reloading; keep what we had
      }
      const current = settings || (await storage.getSettings());
      if (signedIn !== true || generation !== accountGeneration) return;
      if (normalizeDirection(current.learningDirection) !== "en-ja") next = null;
      course = next;
      overlay.setCourse(course, course ? courseActions : null);
    })();
    courseLoad = run;
    return run;
  }

  const courseActions: overlay.CourseActions = {
    openLesson: () => {
      if (!course) return;
      chrome.runtime.sendMessage({ type: "avc-open-url", url: lessonUrl(course, "watch") }).catch(() => {});
    },
    finish: async () => {
      adapter?.getVideo()?.pause();
      const res = (await chrome.runtime.sendMessage({ type: "avc-n5-finish" })) as { ok?: boolean; error?: string } | undefined;
      if (!res?.ok) throw new Error(res?.error || "Practice could not open. Please try again.");
      listeningActive = false;
      stopCachePolling();
      stopPlaybackRelay();
    },
  };

  /** Light up the lesson's words in a line just heard, and save them to the account. */
  async function hearCourseWords(line: string): Promise<void> {
    if (!courseLoad) void loadCourse();
    await courseLoad;
    const lesson = course;
    if (!lesson || studyLang() !== "ja") return;
    if (!(await ensureJa())) return;
    const tokens = await tokenizeJa(line);
    if (course !== lesson) return;
    const ids = wordsHeard(tokens, lesson.words, (base) => dict.lookup(base)?.reading ?? null);
    if (!ids.length) return;
    overlay.courseHeard(ids, line);
    const fresh = ids.filter((id) => !lesson.heard.includes(id));
    if (!fresh.length) return;
    lesson.heard = [...lesson.heard, ...fresh];
    chrome.runtime.sendMessage({ type: "avc-n5-heard", lessonId: lesson.id, wordIds: fresh }).catch(() => {});
  }

  // Listening mode: the offscreen document transcribes this tab's audio and the
  // background forwards Japanese text here. Only the frame that owns the video
  // handles it (matters on sites whose player lives in an iframe).
  chrome.runtime.onMessage.addListener((msg: { type: string; text?: string; start?: number; end?: number; active?: boolean; kind?: string }, _sender, sendResponse) => {
    if (msg.type === "avc-toast") {
      overlay.showToast(msg.text || "", msg.kind === "error" ? "error" : "info");
      return;
    }
    if (msg.type === "avc-limit-reached") {
      void overlay.reportLimitReached((msg.kind as overlay.LimitKind) || "ai");
      return;
    }
    // Signed out (#206): the page must not open the panel, restore Listening,
    // expose a cache key, or process a transcript. Background messages can
    // still arrive for a tab that was open when the learner signed out.
    if (signedIn !== true) {
      if (msg.type === "avc-get-cache-key") sendResponse({ key: null });
      else if (msg.type === "avc-agent-show") sendResponse({ ok: false, visible: false });
      else if (msg.type === "avc-agent-status") sendResponse({ ok: true, visible: false });
      if (
        msg.type === "avc-get-cache-key" ||
        msg.type === "avc-agent-show" ||
        msg.type === "avc-agent-status" ||
        msg.type === "avc-listening-state" ||
        msg.type === "avc-transcript"
      ) return;
    }
    if (msg.type === "avc-get-cache-key") {
      refreshCacheKey();
      sendResponse({ key: cacheKey || null });
      return true;
    }
    if (msg.type === "avc-agent-show") {
      overlay.openAgent();
      void loadCourse();
      sendResponse({ ok: true, visible: true });
      return true;
    }
    if (msg.type === "avc-agent-hide") {
      overlay.closeAgentByUser();
      sendResponse({ ok: true, visible: false });
      return true;
    }
    if (msg.type === "avc-agent-status") {
      sendResponse({ ok: true, visible: overlay.isAgentActive() });
      return true;
    }
    if (msg.type === "avc-subs-diag") {
      sendResponse({ ok: true, diag: { ...subsDiag, translating: episode?.progress() ?? null, englishError: episode?.lastError ?? subs.lastError ?? null } });
      return true;
    }
    if (msg.type === "avc-caption-status") {
      const report = captionReport();
      sendResponse({ ok: true, report, detail: captionStatusDetail(report) });
      return true;
    }
    if (msg.type === "avc-listening-state") {
      listeningActive = !!msg.active;
      if (listeningActive) {
        void loadCourse(true);
        startCachePolling();
        startPlaybackRelay();
      } else {
        stopCachePolling();
        stopPlaybackRelay();
      }
      return;
    }
    if (msg.type !== "avc-transcript") return;
    handleTranscript(msg.text || "", typeof msg.start === "number" ? msg.start : undefined,
      typeof msg.end === "number" ? msg.end : undefined);
  });

  /**
   * A line heard from the tab's audio (Listening Mode).
   *
   * `start`/`end` are video seconds when known. A warm cache answers for the
   * whole chunk ahead, so a line can arrive before it is spoken; it waits for
   * its moment rather than spoiling it. A line that arrives long after it was
   * spoken goes to the cards but not the Lens (see audioLineIsCurrent).
   */
  function handleTranscript(text: string, start: number | undefined, end: number | undefined): void {
    // One source of subtitles at a time. The player's own track has these
    // lines already, exactly timed. The page's own subtitles do too: heard
    // lines arrive late and would fight them for the same subtitle, so they
    // only go to the cards.
    if (episode) return;
    const pageLive = Date.now() - lastPageLineAt < 15_000;
    if (!pageLive) subsDiag.source = "audio";
    const a = pickAdapter();
    if (!a) { warn("transcript arrived but no adapter matched this frame"); return; }
    const video = a.getVideo();
    if (!video) { log("transcript ignored (no video in this frame)"); return; }
    const rawTranscript = text.trim();
    if (pipelineDisabled || !rawTranscript) return;

    const ahead = typeof start === "number" ? start - video.currentTime : 0;
    if (ahead > EARLY_LINE_TOLERANCE_SEC) {
      if (ahead > MAX_EARLY_HOLD_SEC) return; // a seek or a stale window; the cache poll covers it
      // Seconds early: long enough to have its English ready when it is due.
      if (settings && lensOn(settings) && Date.now() - lastPageLineAt >= 15_000) {
        for (const piece of splitForLens(text.trim(), studyLang())) void prefetchEnglish(piece, a);
      }
      const sessionId = currentSessionId();
      const generation = cachePollGeneration;
      setTimeout(() => {
        if (currentSessionId() !== sessionId || cachePollGeneration !== generation) return;
        handleTranscript(text, start, end);
      }, (ahead * 1000) / (video.playbackRate || 1));
      return;
    }

    log("transcript received:", rawTranscript);
    if (typeof start === "number" && !emittedCueKeys.remember(`${start}:${rawTranscript}`)) return;
    const context: LineContext = { en: contextForAudio(a, start), fromAudio: true };
    // The Lens shows the utterance in subtitle-sized pieces, and only while it
    // is still the scene on screen.
    const seq = !pageLive && audioLineIsCurrent(video, start, end) ? showPacedLens(rawTranscript, context) : -1;
    const direction = normalizeDirection(settings?.learningDirection);
    const segments = rawTranscript
      .split(direction === "ja-en" ? /(?<=[.!?])\s+/ : /(?<=[。！？])/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const seg of segments) onLine(seg, context, { lens: false, lensSeq: seq });
  }

  /**
   * Say something when the video has no usable study-language captions.
   *
   * Cards just stopped appearing on those clips while Listening Mode could
   * still read as active, so the extension looked dead (issue #128). One notice
   * per video, and none at all when Listening Mode is already covering for the
   * missing captions or when nothing was going to read them anyway.
   */
  async function maybeExplainMissingCaptions(): Promise<void> {
    if (captionNoticeShown) return;
    const report = captionReport();
    if (report.state !== "missing") return;
    let current: Settings;
    try {
      current = await storage.getSettings();
    } catch {
      return;
    }
    const direction = normalizeDirection(current.learningDirection);
    const text = captionNoticeText(report, {
      listening: listeningActive,
      cardsOn: current.pauseMode !== "off",
      lensOn: direction === "en-ja" && current.subLens !== false,
    });
    if (!text) return;
    captionNoticeShown = true;
    overlay.showToast(text, "info");
  }

  onCaptions(() => {
    void maybeExplainMissingCaptions();
  });

  // Settings apply the moment they change — from the popup, the copilot's own
  // controls, or the options page — instead of at the next subtitle line.
  // Turning the Lens off has to take it off the screen now.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes.settings) return;
    storage.getSettings().then((next) => {
      settings = next;
      setAdapterDirection(normalizeDirection(next.learningDirection));
      if (!lensOn(next) || !siteEnabled(next)) {
        cancelPacedLens();
        hideLens();
      }
      overlay.applyPanelSettings(next);
      syncNativeSubs();
      if (signedIn === false) syncSigninChip();
      if (courseLoad || course) void loadCourse();
    }).catch(() => {});
  });

  // The account gate (#206) follows the token live: a sign-in starts the
  // pipeline without a reload, a sign-out takes the learning UI away and
  // brings the chip back.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[SIGNIN_CHIP_DISMISSED_KEY]) {
      signinChipDismissed = changes[SIGNIN_CHIP_DISMISSED_KEY].newValue === true;
      syncSigninChip();
    }
    if (area !== "local" || !changes.syncToken) return;
    const next = isSignedIn(changes.syncToken.newValue);
    accountGeneration++;
    signedIn = next;
    lastContextTitle = "";
    if (next) {
      signinChipDismissed = false;
      unmountSigninChip();
      log("account gate: signed in, starting pipeline");
      pickAdapter();
      requestNetflixTracks();
      prefetchAnimeContext(currentTitle());
      if (initialized) startWatchInterval();
      // Another account, or the first sign-in: its lesson is not the old one's.
      if (courseLoad || course) void loadCourse(true);
    } else {
      log("account gate: signed out, stopping pipeline");
      stopSignedOutPipeline();
      void getSigninChipDismissed().then((dismissed) => {
        signinChipDismissed = dismissed;
        syncSigninChip();
      });
      course = null;
      courseLoad = null;
    }
  });

  /**
   * The 🎉 first-card moment (#77), shown where the learner actually is: on the
   * episode, a beat after they saved the word.
   *
   * Driven off the storage change rather than the judgment call sites, so it
   * covers both ways to mine — the copilot card and a Subtitle Lens click —
   * without either of them knowing about onboarding. The stamp is write-once,
   * so this fires exactly once per install.
   */
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    const change = changes[ONBOARDING_STORAGE_KEY];
    if (!change) return;
    if (!isFirstCardTransition(change.oldValue, change.newValue)) return;
    overlay.showToast("\u{1F389} First card saved. It comes back for review on its own.", "info", {
      label: "Open review dashboard",
      onClick: () => {
        chrome.runtime
          .sendMessage({ type: "avc-open-url", url: cloudAppUrl("review", "first_card_toast") })
          .catch(() => {});
      },
    });
  });

  /**
   * Put the tab's session back together after a reload.
   *
   * Listening Mode lives in the background and the offscreen document, so it
   * survives a refresh that wipes this script and the Copilot panel with it.
   * That left Listening "Live" next to a closed Copilot and no word panel
   * (issue #126). Ask what this tab was doing and restore both sides.
   */
  async function restoreTabSession(): Promise<void> {
    if (signedIn !== true) return;
    const generation = accountGeneration;
    let state: { listening?: boolean; copilot?: boolean } | undefined;
    try {
      state = await chrome.runtime.sendMessage({ type: "avc-session-state" });
    } catch {
      return; // background asleep or extension reloading; nothing to restore
    }
    if (!state || signedIn !== true || generation !== accountGeneration) return;
    if (state.copilot || state.listening) void loadCourse();
    if (state.copilot) overlay.openAgent();
    if (state.listening && !listeningActive) {
      log("restoring listening session after reload");
      listeningActive = true;
      startCachePolling();
      startPlaybackRelay();
      void maybeExplainMissingCaptions();
    }
  }

  // Keep the background's per-tab record of the panel honest, however the
  // panel was opened or closed, so the next reload restores what was there.
  overlay.onAgentVisibility((open) => {
    chrome.runtime.sendMessage({ type: "avc-copilot-state", open }).catch(() => {});
  });

  // The account gate reads the token before anything else can start. Until it
  // answers, pickAdapter returns null; after it answers, this block starts the
  // pipeline exactly as the old synchronous boot did.
  void (async () => {
    await readAccountState();
    const initial = pickAdapter();
    lastSessionId = initial ? sessionIdentity(platformForAdapter(initial), studyLang()) : location.pathname;
    refreshCacheKey();
    if (signedIn === true) {
      requestNetflixTracks();
      prefetchAnimeContext(currentTitle());
      void restoreTabSession();
    }
  })();

  // Keep polling: an adapter can appear late, and after a sign-in the next
  // tick starts it even if the boot read raced a page that was still loading.
  const pickTimer = setInterval(() => {
    if (pickAdapter()) clearInterval(pickTimer);
  }, 2000);

  setInterval(() => {
    pickAdapter();
    syncSigninChip();
    const sid = currentSessionId();
    if (sid !== lastSessionId) {
      lastSessionId = sid;
      targetedThisSession.clear();
      lastLine = "";
      cancelPacedLens();
      hideLens();
      // A card and a queued line belong to the video they came from. Advancing
      // a playlist used to leave both standing, so the new video opened with
      // the previous clip's word on screen (issue #125).
      overlay.dismissAgent();
      pendingLines.length = 0;
      judgedLensSeqs.clear();
      contextSubs.clear();
      subs.clear();
      pageHasEnglish = false;
      subsNoticeShown = false;
      emittedCueKeys.clear();
      lastContextTitle = "";
      resetCaptions();
      captionNoticeShown = false;
      refreshCacheKey();
      log("session reset for new video:", sid);
      stopTimeline();
      offsetSamples.length = 0;
      netflixOffset = 0;
      netflixAdBreak = false;
      lastClock = null;
      lastPageLineAt = 0;
      Object.assign(subsDiag, { source: "none", jaLines: 0, english: "none", offsetMs: 0, adBreak: false, pageChecked: 0, pageMatched: 0, lastMismatch: "" });
      requestNetflixTracks();
      prefetchAnimeContext(currentTitle());
    }
  }, 2000);

  window.addEventListener("message", (e: MessageEvent) => {
    if (e.source !== window) return;
    if (e.data?.source !== "avc") return;
    if (e.data.type === "avc-netflix-video-id" && e.data.videoId) {
      window.__avcNetflixVideoId = e.data.videoId;
      refreshCacheKey();
      requestNetflixTracks();
    }
    if (e.data.type === "avc-netflix-timedtext") useNetflixTracks(e.data);
    if (e.data.type === "avc-netflix-clock") onNetflixClock(e.data);
  });

  // Legacy: stop auto-opening the sidebar on every page after an old popup session pinned it.
  void storage.setAgentPinned(false);

})();

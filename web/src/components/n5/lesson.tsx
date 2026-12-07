"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { N5Attempt, N5Lesson, N5LessonProgress, N5Progress, N5Script } from "../../../../shared/n5/contracts";
import { buildDrill, requeue, type DrillRound } from "@/lib/n5/drill";
import { CourseFailure, courseRequest, Failure, Loading, newKey, useCourse } from "./common";
import { PlayButton, playAudio } from "./audio";
import { PlayerShell, StepBar } from "./player";
import { CourseGuide, StepGuide } from "./guide";
import { SECTIONS, completedSteps, markLocalStep, readLocalSteps, sectionIndex, stepsFor, unitLabel, type StepId } from "@/lib/n5/steps";

export function CourseLesson({ lessonId, ownerId, script }: { lessonId: string; ownerId: string; script?: N5Script }) {
  const load = useCallback(
    async (signal: AbortSignal) => {
      const [lesson, progress] = await Promise.all([
        courseRequest<N5Lesson>(`/lessons/${lessonId}${script ? `?script=${script}` : ""}`, undefined, undefined, signal),
        courseRequest<N5Progress>("/me/progress", undefined, undefined, signal),
      ]);
      const attempts = await Promise.allSettled(
        progress.attempts
          .filter((attempt) => attempt.status === "active" && (attempt.lessonId === undefined || attempt.lessonId === lesson.id))
          .map((attempt) => courseRequest<N5Attempt>(`/attempts/${attempt.id}`, undefined, undefined, signal)),
      );
      return {
        lesson,
        active: attempts.flatMap((result) =>
          result.status === "fulfilled" && result.value.lessonId === lesson.id && result.value.contentVersion === lesson.contentVersion ? [result.value] : [],
        ),
        status: progress.lessons?.find((l) => l.lessonId === lesson.id) ?? null,
        completed: progress.attempts.filter((a) => a.status === "complete" && a.lessonId === lesson.id).reverse(),
      };
    },
    [lessonId, script],
  );
  const state = useCourse(load);
  if (state.error)
    return (
      <>
        <Failure error={state.error} />
        <Link href="/app/n5">Back to your course</Link>
      </>
    );
  if (!state.data) return <Loading variant="lesson" label="Opening your lesson…" />;
  // Keyed: moving to another lesson keeps the old data on screen until the new
  // loads, and step state must not carry across.
  return <LessonContent key={state.data.lesson.id} ownerId={ownerId} {...state.data} />;
}

type Step = StepId;
const STEPS: { id: Step; label: string }[] = [
  { id: "learn", label: "Learn" },
  { id: "drill", label: "Drill" },
  { id: "practice", label: "Practice" },
  { id: "speak", label: "Speak" },
];

function LessonContent({
  lesson,
  ownerId,
  active,
  status,
  completed,
}: {
  lesson: N5Lesson;
  ownerId: string;
  active: N5Attempt[];
  status: N5LessonProgress | null;
  completed: N5Progress["attempts"];
}) {
  const router = useRouter();
  const [local, setLocal] = useState<StepId[]>(() => readLocalSteps(ownerId, lesson.id));
  const [guide, setGuide] = useState(false);
  const steps = stepsFor(lesson.kind);
  const [step, setStep] = useState<Step>(() => {
    const hash = typeof location === "undefined" ? "" : location.hash.slice(1);
    if (steps.includes(hash as Step)) return hash as Step;
    return status?.status === "passed" || active.length ? "practice" : "learn";
  });
  function go(next: Step) {
    if (next === "speak") return router.push(`/app/n5/speak/${lesson.id}`);
    setStep(next);
    history.replaceState(null, "", `#${next}`);
    document.getElementById("n5-step")?.focus();
  }
  function complete(s: "learn" | "drill") {
    markLocalStep(ownerId, lesson.id, s);
    setLocal((all) => (all.includes(s) ? all : [...all, s]));
  }
  const doneSet = completedSteps(lesson.kind, status ?? undefined, local);
  const position = steps.indexOf(step);
  const sectionNumber = sectionIndex(lesson.unit);
  const section = SECTIONS[sectionNumber];
  return (
    <PlayerShell ownerId={ownerId} lessonId={lesson.id} step={step} localDone={local} onStep={go}>
      <header className="n5-unit-head">
        <nav className="n5-crumbs n5-crumbs-light" aria-label="Breadcrumb">
          <Link href="/app/n5">Course home</Link> <span aria-hidden>›</span> Section {sectionNumber + 1}: {section.title} <span aria-hidden>›</span> Day {lesson.unit}
        </nav>
        <p className="n5-eyebrow">
          Day {lesson.unit} · {unitLabel(lesson)} · about an hour · {lesson.script}
        </p>
        <h1>{lesson.title}</h1>
        <p className="n5-lead">{lesson.canDo}</p>
        <div className="n5-unit-stats">
          <span>
            <strong>{doneSet.size}</strong>/{steps.length} steps done
          </span>
          {status?.bestPercent != null && (
            <span>
              Best score <strong>{Math.round(status.bestPercent)}%</strong> {status.status === "passed" ? "· passed" : "· 80% passes"}
            </span>
          )}
          {status?.speaking === "demonstrated" && <span>Speaking demonstrated</span>}
          <button type="button" className="n5-link" onClick={() => setGuide(true)}>
            How this course works
          </button>
        </div>
      </header>
      {guide && <CourseGuide open onClose={() => setGuide(false)} />}
      <nav className="n5-steps" aria-label="Lesson steps">
        {STEPS.filter((s) => steps.includes(s.id)).map((s, index) => (
          <button
            key={s.id}
            type="button"
            className="n5-step"
            aria-current={step === s.id ? "step" : undefined}
            data-done={doneSet.has(s.id) || undefined}
            onClick={() => go(s.id)}
          >
            <span className="n5-step-mark" data-done={doneSet.has(s.id) || undefined} aria-hidden>
              {doneSet.has(s.id) ? <Icon name="check" size={11} /> : index + 1}
            </span>
            {s.label}
          </button>
        ))}
      </nav>
      <div id="n5-step" tabIndex={-1} className="n5-step-body">
        <StepGuide step={step} position={position + 1} total={steps.length} />
        {step === "learn" && (
          <Learn
            lesson={lesson}
            onDone={() => {
              complete("learn");
              go("drill");
            }}
          />
        )}
        {step === "drill" && (
          <Drill
            lesson={lesson}
            onDone={() => {
              complete("drill");
              go("practice");
            }}
          />
        )}
        {step === "practice" && <Practice lesson={lesson} ownerId={ownerId} active={active} completed={completed} />}
        {step === "speak" && <SpeakIntro lesson={lesson} status={status} />}
      </div>
      <StepBar lessonId={lesson.id} steps={steps} step={step} onStep={go} previousLessonId={lesson.previousLessonId} nextLessonId={lesson.nextLessonId} />
    </PlayerShell>
  );
}

type Card = N5Lesson["vocabulary"][number];
type Note = NonNullable<N5Lesson["notes"]>[number];
/** lang="ja" only on text in Japanese script; kana of the day shows kana even for a romaji learner. */
const langOf = (text: string) => (/[\u3040-\u30ff\u4e00-\u9fff]/.test(text) ? "ja" : undefined);
/** Device-speech fallback only for kana text, never romaji or kanji. */
const kanaOf = (text: string) => (/[\u3040-\u30ff]/.test(text) && !/[\u4e00-\u9fff]/.test(text) ? text : undefined);

function NotePanel({ note, eyebrow }: { note: Note; eyebrow: string }) {
  return (
    <section className="n5-panel n5-notes">
      <p className="n5-eyebrow">{eyebrow}</p>
      <h2 lang={langOf(note.heading)}>{note.heading}</h2>
      {note.body.map((p) => (
        <p key={p}>{p}</p>
      ))}
      {note.table && (
        <div className="n5-note-table">
          <table>
            <thead>
              <tr>
                {note.table.head.map((h, i) => (
                  <th key={i} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {note.table.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j} lang={langOf(cell)}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {note.examples.length > 0 && (
        <ul className="n5-examples">
          {note.examples.map((e) => (
            <li key={e.audio}>
              <PlayButton path={`/audio/${e.audio}`} label={e.text} kana={kanaOf(e.text)} compact />
              <span>
                <strong data-owned-japanese lang={langOf(e.text)}>
                  {e.text}
                </strong>
                <small>{e.english}</small>
              </span>
            </li>
          ))}
        </ul>
      )}
      {note.trap && (
        <p className="n5-callout n5-trap">
          <strong>Watch out:</strong> {note.trap}
        </p>
      )}
    </section>
  );
}

/** One flashcard deck: tap to flip, arrows to move, and the full list underneath. */
function Deck({ id, title, noun, cards }: { id: string; title: string; noun: string; cards: Card[] }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = cards[index];
  function move(delta: number) {
    setFlipped(false);
    setIndex((i) => (i + delta + cards.length) % cards.length);
  }
  if (!cards.length) return null;
  return (
    <section className="n5-panel" aria-labelledby={`n5-${id}-title`} data-deck={id}>
      <div className="n5-row">
        <h2 id={`n5-${id}-title`}>{title}</h2>
        <span className="n5-muted">
          {noun} {index + 1} of {cards.length}
          <span className="n5-keys-hint"> · use the arrow keys</span>
        </span>
      </div>
      {card && (
        <div
          className="n5-flashcard"
          data-flipped={flipped || undefined}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") move(1);
            if (e.key === "ArrowLeft") move(-1);
          }}
        >
          <button type="button" className="n5-card-arrow" onClick={() => move(-1)} aria-label={`Previous ${noun.toLowerCase()}`}>
            <Icon name="chevron-left" size={22} />
          </button>
          <div className="n5-flashcard-stage">
            <button type="button" className="n5-flashcard-face" key={card.id} onClick={() => setFlipped((f) => !f)} aria-label={flipped ? `Show the ${noun.toLowerCase()}` : "Show the meaning"}>
              <strong data-owned-japanese lang={langOf(card.reading)}>
                {card.reading}
              </strong>
              <span className="n5-flashcard-meaning" aria-live="polite">
                {flipped ? card.meaning : "Tap to reveal the meaning"}
              </span>
            </button>
            <div className="n5-flashcard-audio">
              <PlayButton path={`/audio/${card.audio}`} label={card.reading} kana={kanaOf(card.reading)} />
            </div>
          </div>
          <button type="button" className="n5-card-arrow" onClick={() => move(1)} aria-label={`Next ${noun.toLowerCase()}`}>
            <Icon name="chevron-right" size={22} />
          </button>
        </div>
      )}
      <ol className="n5-card-dots" aria-label={title}>
        {cards.map((v, i) => (
          <li key={v.id}>
            <button
              type="button"
              aria-label={`${noun} ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => {
                setFlipped(false);
                setIndex(i);
              }}
            />
          </li>
        ))}
      </ol>
      <details className="n5-wordlist">
        <summary>
          All {cards.length} {title.toLowerCase()}
        </summary>
        <ul>
          {cards.map((v) => (
            <li key={v.id}>
              <strong data-owned-japanese lang={langOf(v.reading)}>
                {v.reading}
              </strong>
              <span>{v.meaning}</span>
              <PlayButton path={`/audio/${v.audio}`} label={v.reading} kana={kanaOf(v.reading)} compact slow={false} />
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}

function Learn({ lesson, onDone }: { lesson: N5Lesson; onDone: () => void }) {
  const [english, setEnglish] = useState(false);
  const notes = lesson.notes ?? [];
  const group = (g?: "kana" | "kanji") => ({ notes: notes.filter((n) => n.group === g), cards: lesson.vocabulary.filter((v) => v.group === g) });
  const kana = group("kana");
  const kanji = group("kanji");
  const main = group(undefined);
  async function playAll() {
    for (const line of lesson.dialogue) {
      try {
        await playAudio(`/audio/${line.audio}`);
      } catch {
        return;
      }
    }
  }
  return (
    <>
      {kana.notes.map((note) => (
        <NotePanel key={note.heading} note={note} eyebrow="Kana of the day" />
      ))}
      <Deck id="kana" title="Kana of the day" noun="Card" cards={kana.cards} />
      {kanji.notes.map((note) => (
        <NotePanel key={note.heading} note={note} eyebrow="Kanji of the day" />
      ))}
      <Deck id="kanji" title="Kanji of the day" noun="Kanji" cards={kanji.cards} />
      {main.notes.map((note) => (
        <NotePanel key={note.heading} note={note} eyebrow="Lesson notes" />
      ))}
      <Deck id="words" title={kana.cards.length ? "Words and phrases" : "Words"} noun="Word" cards={main.cards} />
      {lesson.grammar.map((g) => (
        <section key={g.id} className="n5-panel n5-grammar">
          <p className="n5-eyebrow">Grammar</p>
          <h2>{g.title}</h2>
          <p>{g.explanation}</p>
          <ul className="n5-examples">
            {g.examples.map((e) => (
              <li key={e.audio}>
                <PlayButton path={`/audio/${e.audio}`} label={e.text} kana={kanaOf(e.text)} compact />
                <span>
                  <strong data-owned-japanese lang={langOf(e.text)}>
                    {e.text}
                  </strong>
                  <small>{e.english}</small>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {lesson.dialogue.length > 0 && (
      <section className="n5-panel">
          <div className="n5-row">
            <h2>Model conversation</h2>
            <span className="n5-actions">
              <button type="button" onClick={playAll}>
                <Icon name="play" size={12} /> Play all
              </button>
              <button type="button" aria-pressed={english} onClick={() => setEnglish((v) => !v)}>
                {english ? "Hide English" : "Show English"}
              </button>
            </span>
          </div>
          <ol className="n5-dialogue">
            {lesson.dialogue.map((line) => (
              <li key={line.audio} data-speaker={line.speaker}>
                <PlayButton path={`/audio/${line.audio}`} label={line.text} kana={kanaOf(line.text)} compact slow={false} />
                <span>
                  <strong data-owned-japanese lang={langOf(line.text)}>
                    {line.text}
                  </strong>
                  {english && <small>{line.english}</small>}
                </span>
              </li>
            ))}
          </ol>
          <p className="n5-muted">Original practice sentences written for this course.</p>
        </section>
      )}
      <div className="n5-actions n5-end">
        <button type="button" className="n5-primary n5-big" onClick={onDone}>
          I&apos;ve studied these, start the drill <Icon name="arrow-right" />
        </button>
      </div>
    </>
  );
}

function Drill({ lesson, onDone }: { lesson: N5Lesson; onDone: () => void }) {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  return <DrillRun key={seed} lesson={lesson} seed={seed} onAgain={() => setSeed(Math.floor(Math.random() * 1e9))} onDone={onDone} />;
}

function DrillRun({ lesson, seed, onAgain, onDone }: { lesson: N5Lesson; seed: number; onAgain: () => void; onDone: () => void }) {
  const cards = lesson.vocabulary;
  const [rounds, setRounds] = useState<DrillRound[]>(() => buildDrill(cards, seed));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, tried: 0 });
  const round = rounds[index];
  useEffect(() => {
    if (round?.audio) playAudio(`/audio/${round.audio}`).catch(() => {});
  }, [round]);
  if (!round)
    return (
      <section className="n5-panel n5-drill-done" aria-live="polite">
        <p className="n5-eyebrow">Drill complete</p>
        <h2>
          {score.right} / {score.tried} right first time
        </h2>
        <p className="n5-muted">Missed words came back once. Drills are instant practice; they don&apos;t affect your score.</p>
        <div className="n5-actions">
          <button type="button" onClick={onAgain}>
            Drill again
          </button>
          <button type="button" className="n5-primary" onClick={onDone}>
            Continue <Icon name="arrow-right" />
          </button>
        </div>
      </section>
    );
  function choose(id: string) {
    if (picked) return;
    setPicked(id);
    const correct = id === round.answerId;
    if (!round.key.includes(":again:")) setScore((s) => ({ right: s.right + (correct ? 1 : 0), tried: s.tried + 1 }));
    setRounds((all) => requeue(all, index, correct, cards, seed));
  }
  return (
    <section className="n5-panel n5-drill" aria-live="polite">
      <div className="n5-progress" aria-hidden>
        <span style={{ width: `${(index / rounds.length) * 100}%` }} />
      </div>
      <p className="n5-eyebrow">
        {round.kind === "meaning" ? "Pick the Japanese" : round.kind === "word" ? "What does it mean?" : "Listen and pick the meaning"} · {index + 1} / {rounds.length}
      </p>
      {round.kind === "listen" ? (
        <div className="n5-drill-prompt">
          <PlayButton path={`/audio/${round.audio}`} label="the word" />
        </div>
      ) : (
        <p className="n5-drill-prompt" data-owned-japanese={round.kind === "word" || undefined} lang={round.kind === "word" ? langOf(round.prompt) : undefined}>
          {round.prompt}
        </p>
      )}
      <div className="n5-choices">
        {round.options.map((option, i) => (
          <button
            key={option.id}
            type="button"
            className="n5-choice"
            data-result={picked ? (option.id === round.answerId ? "right" : option.id === picked ? "wrong" : undefined) : undefined}
            disabled={Boolean(picked)}
            onClick={() => choose(option.id)}
          >
            <kbd aria-hidden>{i + 1}</kbd>
            <span data-owned-japanese={option.japanese || undefined} lang={option.japanese ? langOf(option.label) : undefined}>
              {option.label}
            </span>
          </button>
        ))}
      </div>
      {picked && (
        <div className="n5-feedback" data-result={picked === round.answerId ? "right" : "wrong"}>
          <strong>{picked === round.answerId ? "Correct!" : "Not quite."}</strong>
          {(() => {
            const card = cards.find((c) => c.id === round.cardId)!;
            return (
              <span>
                <span data-owned-japanese lang={langOf(card.reading)}>
                  {card.reading}
                </span>{" "}
                = {card.meaning}
              </span>
            );
          })()}
          <button type="button" className="n5-primary" autoFocus onClick={() => { setPicked(null); setIndex((i) => i + 1); }}>
            Next
          </button>
        </div>
      )}
      <KeyChoices count={round.options.length} disabled={Boolean(picked)} onPick={(i) => choose(round.options[i].id)} />
    </section>
  );
}

/** Number keys pick choices while the round is open. */
export function KeyChoices({ count, disabled, onPick }: { count: number; disabled: boolean; onPick: (index: number) => void }) {
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (disabled || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLElement && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= count) onPick(n - 1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [count, disabled, onPick]);
  return null;
}

function Practice({
  lesson,
  ownerId,
  active,
  completed,
}: {
  lesson: N5Lesson;
  ownerId: string;
  active: N5Attempt[];
  completed: N5Progress["attempts"];
}) {
  const router = useRouter();
  const lock = useRef(false);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const memoryKeys = useRef<Record<string, string>>({});
  // Start receipts are scoped by script, so a lost response never resumes another script's attempt.
  function operationKey(kind: string) {
    const storageKey = `avc:n5:op:${ownerId}:${lesson.id}:${lesson.contentVersion}:${lesson.script}:${kind}`;
    try {
      const stored = sessionStorage.getItem(storageKey);
      if (stored && /^[a-zA-Z0-9_-]{1,100}$/.test(stored)) return { storageKey, key: stored };
    } catch {
      /* optional storage */
    }
    const key = memoryKeys.current[kind] ?? newKey();
    memoryKeys.current[kind] = key;
    try {
      sessionStorage.setItem(storageKey, key);
    } catch {
      /* optional storage */
    }
    return { storageKey, key };
  }
  async function start() {
    if (lock.current) return;
    lock.current = true;
    abort.current = new AbortController();
    setBusy(true);
    setError(null);
    const op = operationKey("start");
    try {
      const attempt = await courseRequest<N5Attempt>(
        "/attempts",
        { lessonId: lesson.id, contentVersion: lesson.contentVersion, script: lesson.script, idempotencyKey: op.key },
        undefined,
        abort.current.signal,
      );
      try {
        sessionStorage.removeItem(op.storageKey);
      } catch {}
      delete memoryKeys.current.start;
      router.push(`/app/n5/attempts/${attempt.id}`);
    } catch (e) {
      setError(e);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const objective = lesson.questions.filter((q) => q.kind === "choice").length;
  const typed = lesson.questions.length - objective;
  return (
    <section className="n5-panel">
      <p className="n5-eyebrow">Practice</p>
      <h2>{typed ? `${objective} questions and ${typed} short ${lesson.script === "romaji" ? "romaji" : "kana"} answers` : `${objective} questions`}</h2>
      <p>
        {lesson.kind === "kana"
          ? "Today's kana questions (always in kana), then the conversation. Graded on the server; score 80% to pass the day. Typed answers get AI feedback after you finish."
          : "Graded on the server, including today's kanji. Score 80% to pass the day. Typed answers get AI feedback after you finish."}
      </p>
      {typed > 0 && lesson.script === "kana" && (
        <p className="n5-muted">Typed answers are in kana: turn on a Japanese keyboard (on a Mac, the Japanese Romaji input) and type the romaji; it turns into kana as you go.</p>
      )}
      {active.length > 0 && (
        <div aria-label="Unfinished practice" className="n5-stack">
          {active.map((attempt) => (
            <Link key={attempt.id} className="n5-primary" href={`/app/n5/attempts/${attempt.id}`}>
              Resume unfinished {attempt.script} practice
            </Link>
          ))}
          <p className="n5-muted">Starting another practice creates a separate attempt. You can keep up to five unfinished attempts.</p>
        </div>
      )}
      {Boolean(error) && <Failure error={error} />}
      {error instanceof CourseFailure && error.code === "enrolment_changed" && (
        <button className="n5-secondary" onClick={() => location.assign(`/app/n5/lessons/${lesson.id}`)}>
          Reload lesson
        </button>
      )}
      <div className="n5-actions">
        <button className="n5-primary n5-big" disabled={busy} onClick={start}>
          {busy ? "Opening practice…" : active.length ? "Start another practice" : "Begin practice"}
        </button>
      </div>
      {completed.length > 0 && (
        <div className="n5-history">
          <h3>Your results</h3>
          {completed.slice(0, 5).map((a) => (
            <Link key={a.id} href={`/app/n5/results/${a.id}`} className="n5-resume">
              {a.result ? `${a.result.correct}/${a.result.total} · ${Math.round(a.result.objectivePercent)}%${a.result.passed ? " · passed" : ""}` : "Result"} ({a.script})
              <Icon name="arrow-right" />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

function SpeakIntro({ lesson, status }: { lesson: N5Lesson; status: N5LessonProgress | null }) {
  return (
    <section className="n5-panel n5-speak-intro">
      <p className="n5-eyebrow">Speak with Haru</p>
      <h2>{lesson.speaking.goal}</h2>
      <ul className="n5-goals">
        {lesson.speaking.prompts.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <p>
        Haru is an AI conversation partner who uses today&apos;s words. Hold the mic to talk or type your replies. You&apos;ll get a short rubric and one correction at the end.
      </p>
      {status && status.speaking !== "not_started" && (
        <p className="n5-muted">
          Last result: {status.speaking === "demonstrated" ? "speaking demonstrated" : status.speaking === "needs_practice" ? "keep practising" : "typed practice only"}
        </p>
      )}
      <Link className="n5-primary n5-big" href={`/app/n5/speak/${lesson.id}`}>
        Start a conversation
      </Link>
    </section>
  );
}

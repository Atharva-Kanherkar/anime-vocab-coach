"use client";
import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "./icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { N5Enrolment, N5LessonProgress, N5Script } from "../../../../shared/n5/contracts";
import { SECTIONS, STEP_INFO, completedSteps, readLocalSteps, sectionIndex, stepsFor, unitLabel, type StepId } from "@/lib/n5/steps";
import { courseRequest, Failure, Loading, newKey, useCourse } from "./common";
import { loadOverview, type Overview } from "./player";
import { CourseGuide, guideSeen } from "./guide";

export function CourseHub({ ownerId = "" }: { ownerId?: string }) {
  const state = useCourse(loadOverview);
  if (state.error)
    return (
      <div className="n5-wrap">
        <Failure error={state.error} />
        <button onClick={() => location.reload()}>Retry loading course</button>
      </div>
    );
  if (!state.data) return <Loading variant="home" label="Getting your course ready…" />;
  return <HubContent {...state.data} ownerId={ownerId} />;
}

const STATUS_LABEL: Record<N5LessonProgress["status"], string> = {
  not_started: "Not started",
  in_progress: "In progress",
  practised: "Practised",
  passed: "Passed",
};
const OUTCOMES = [
  "Read and write hiragana and katakana from scratch, a few a day",
  "Handle everyday conversations: cafés, shops, trains, directions and small talk",
  "Tell the time, count things and ask prices",
  "Use verbs and adjectives in every polite and plain form",
  "Choose the right particle for topic, subject, place and time",
  "Make requests, ask permission, invite people and give reasons",
  "Know the N5 core vocabulary and about 100 kanji",
  "Read short notes and notices, and follow everyday conversations",
  "Sit a full mock of the JLPT N5",
];
const INCLUDES = [
  ["type", "A few new kana or kanji every day"],
  ["book", "One-hour days with detailed notes and tables"],
  ["headphones", "Audio for every word and sentence"],
  ["chat", "AI speaking partner every day"],
  ["pencil", "AI feedback on your written answers"],
] as const satisfies readonly (readonly [IconName, string])[];
export const STEP_ICON: Record<StepId, IconName> = { learn: "book", drill: "bolt", practice: "clipboard", speak: "mic" };

function HubContent({ catalog, course, progress, ownerId }: Overview & { ownerId: string }) {
  const router = useRouter();
  const lock = useRef(false);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  const [script, setScript] = useState<N5Script | null>(progress.enrolment?.script ?? null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [key, setKey] = useState<string | null>(null);
  // First visit opens the guide once; it's always one click away afterwards.
  const [guideOpen, setGuideOpen] = useState(() => !guideSeen());
  const pilot = catalog.tracks.find((t) => t.status === "unreviewed_preview");
  const sections = SECTIONS;
  const unitIds = new Set(course.units.map((u) => u.lessonId));
  // Progress covers every track; this page counts only the current course's units.
  const lessons = (progress.lessons ?? []).filter((l) => unitIds.has(l.lessonId));
  const byLesson = new Map(lessons.map((l) => [l.lessonId, l]));
  const passed = lessons.filter((l) => l.status === "passed").length;
  const total = course.units.length;
  const percent = Math.round((passed / Math.max(1, total)) * 100);
  const nextId = progress.nextLessonId ?? course.units[0]?.lessonId;
  const next = course.units.find((u) => u.lessonId === nextId) ?? course.units[0];
  const [expandedSections, setExpandedSections] = useState<Set<number>>(() => new Set([sectionIndex(next?.number ?? 1)]));
  // Attempts on lessons no longer in the course (the removed anime units, or the older numbering) can't be resumed; hide them.
  const active = progress.attempts.filter((a) => a.status === "active" && (!a.lessonId || unitIds.has(a.lessonId))).reverse();
  const speakingDone = lessons.filter((l) => l.speaking === "demonstrated").length;
  const minutes = course.units.reduce((sum, u) => sum + stepsFor(u.kind).reduce((m, s) => m + STEP_INFO[s].minutes, 0), 0);
  const words = 600;

  /** Reconcile the chosen script on every explicit action: initial progress can be stale. */
  async function open(lessonId: string) {
    if (!script || !pilot || lock.current) return;
    lock.current = true;
    abort.current = new AbortController();
    setBusy(lessonId);
    setError(null);
    const requestKey = key ?? newKey();
    setKey(requestKey);
    try {
      await courseRequest<N5Enrolment>("/enrolments", { trackId: pilot.id, script, idempotencyKey: requestKey }, undefined, abort.current.signal);
      router.push(`/app/n5/lessons/${lessonId}?script=${script}`);
    } catch (e) {
      setError(e);
    } finally {
      lock.current = false;
      setBusy(null);
    }
  }
  const toggle = (index: number) =>
    setExpandedSections((all) => {
      const nextOpen = new Set(all);
      if (nextOpen.has(index)) nextOpen.delete(index);
      else nextOpen.add(index);
      return nextOpen;
    });
  const allOpen = expandedSections.size === sections.length;
  const startLabel = progress.enrolment ? `Continue: Day ${next?.number}` : "Start Day 1";
  const chooseScript = (s: N5Script) => {
    setScript(s);
    setKey(null);
  };

  const card = (
    <aside className="n5-course-card" aria-label="Your course">
      <div className="n5-cover" aria-hidden>
        <span className="n5-cover-label">JLPT N5</span>
        <span className="n5-cover-title">Japanese from zero</span>
        <span className="n5-cover-keys" />
      </div>
      <div className="n5-card-body">
        <div className="n5-card-progress">
          <div>
            <strong>{percent}%</strong> complete
          </div>
          <span className="n5-muted">
            {passed}/{total} days passed{speakingDone ? ` · ${speakingDone} spoken` : ""}
          </span>
          <span className="n5-bar" aria-hidden>
            <span style={{ width: `${percent}%` }} />
          </span>
        </div>
        <div className="n5-field">
          <span className="n5-field-label" aria-hidden>
            Japanese display
          </span>
          <fieldset disabled={Boolean(busy)} className="n5-toggle n5-toggle-wide">
            <legend className="n5-visually-hidden">Japanese display</legend>
            {(["romaji", "kana"] as const).map((s) => (
              <label key={s} data-checked={script === s}>
                <input
                  type="radio"
                  name="course-script"
                  value={s}
                  checked={script === s}
                  onChange={() => chooseScript(s)}
                />
                {s === "romaji" ? "Romaji" : "Kana"}
                <small data-owned-japanese lang={s === "kana" ? "ja" : undefined}>
                  {s === "romaji" ? "aiueo" : "あいうえお"}
                </small>
              </label>
            ))}
          </fieldset>
        </div>
        {next && (
          <div className="n5-card-next">
            <span className="n5-eyebrow">{progress.enrolment ? "Up next" : "Start here"}</span>
            <strong>
              Day {next.number}: {next.title}
            </strong>
            <small className="n5-muted">{unitLabel(next)}</small>
          </div>
        )}
        {Boolean(error) && <Failure error={error} />}
        <button className="n5-primary n5-big n5-block" disabled={!script || !pilot || !next || Boolean(busy)} onClick={() => next && open(next.lessonId)}>
          {busy === next?.lessonId ? "Opening…" : startLabel}
        </button>
        {!script && <p className="n5-muted n5-center">Choose romaji or kana to begin.</p>}
        <p className="n5-card-includes-title">This course includes</p>
        <ul className="n5-card-includes">
          {INCLUDES.map(([icon, text]) => (
            <li key={text}>
              <Icon name={icon} />
              {text}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );

  return (
    <div className="n5-course-home">
      <CourseGuide
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        script={script}
        onScript={chooseScript}
        startLabel={startLabel}
        onStart={() => next && open(next.lessonId)}
      />
      <section className="n5-course-hero">
        <div className="n5-wrap n5-hero-inner">
          <nav className="n5-crumbs" aria-label="Breadcrumb">
            <Link href="/app">AnimeVocab</Link> <span aria-hidden>›</span> Japanese <span aria-hidden>›</span> JLPT N5
          </nav>
          <h1>Japanese for Beginners: JLPT N5</h1>
          <p className="n5-hero-sub">One hour a day: a few new kana or kanji, an everyday conversation or a grammar point, graded practice, and an AI speaking partner. Day 1 starts from zero; day {total} is a mock JLPT N5.</p>
          <div className="n5-hero-tags">
            <span className="n5-pill">Beginner</span>
            <span className="n5-pill">Romaji or kana</span>
            <span className="n5-pill n5-pill-warn">Unreviewed preview</span>
          </div>
          <ul className="n5-hero-meta">
            <li>{total} days</li>
            <li>About an hour a day</li>
            <li>{words}+ words</li>
            <li>~{Math.round(minutes / 60)} hours</li>
            <li>AI speaking practice</li>
          </ul>
          <button type="button" className="n5-hero-guide" onClick={() => setGuideOpen(true)}>
            <Icon name="bulb" size={16} />
            How this course works
          </button>
        </div>
      </section>

      <div className="n5-wrap n5-home-grid">
        {card}
        <div className="n5-home-main">

          {active.length > 0 && (
            <section className="n5-box n5-resume-box">
              <h2>Pick up where you left off</h2>
              {active.map((a) => (
                <Link key={a.id} className="n5-resume" href={`/app/n5/attempts/${a.id}`}>
                  Resume unfinished {a.script} practice
                  {a.lessonId ? ` · Unit ${course.units.find((u) => u.lessonId === a.lessonId)?.number ?? "?"}` : ""}
                  <Icon name="arrow-right" />
                </Link>
              ))}
            </section>
          )}

          <section className="n5-box n5-learn-box">
            <h2>What you&apos;ll learn</h2>
            <ul className="n5-outcomes">
              {OUTCOMES.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </section>

          <section className="n5-syllabus" aria-labelledby="n5-content-title">
            <div className="n5-syllabus-head">
              <h2 id="n5-content-title">Course content</h2>
              <span className="n5-muted">
                {sections.length} sections · {total} days
              </span>
              <button type="button" className="n5-link" onClick={() => setExpandedSections(allOpen ? new Set() : new Set(sections.map((_, i) => i)))}>
                {allOpen ? "Collapse all sections" : "Expand all sections"}
              </button>
            </div>
            <div className="n5-syllabus-body">
              {sections.map((section, index) => {
                const units = course.units.filter((u) => u.number >= section.range[0] && u.number <= section.range[1]);
                const sectionPassed = units.filter((u) => byLesson.get(u.lessonId)?.status === "passed").length;
                const expanded = expandedSections.has(index);
                return (
                  <section key={section.title} className="n5-syl-section">
                    <button type="button" className="n5-syl-toggle" aria-expanded={expanded} onClick={() => toggle(index)}>
                      <span className="n5-chevron" aria-hidden>
                <Icon name="chevron" size={14} />
              </span>
                      <strong>
                        Section {index + 1}: {section.title}
                      </strong>
                      <span className="n5-muted">
                        {sectionPassed}/{units.length} passed · {units.length} days
                      </span>
                    </button>
                    {expanded && (
                      <ol className="n5-syl-units">
                        {units.map((u) => {
                          const p = byLesson.get(u.lessonId);
                          const status = p?.status ?? "not_started";
                          const done = completedSteps(u.kind, p, ownerId ? readLocalSteps(ownerId, u.lessonId) : []);
                          const steps = stepsFor(u.kind);
                          const isNext = u.lessonId === next?.lessonId;
                          return (
                            <li key={u.id} data-status={status} data-next={isNext || undefined}>
                              <button
                                type="button"
                                className="n5-syl-unit"
                                disabled={!script || Boolean(busy)}
                                onClick={() => open(u.lessonId)}
                                aria-label={`Day ${u.number}: ${u.title}. ${STATUS_LABEL[status]}`}
                              >
                                <span className="n5-check" data-state={status === "passed" ? "done" : isNext ? "current" : done.size ? "partial" : "todo"} aria-hidden>
                                  {status === "passed" && <Icon name="check" size={12} />}
                                </span>
                                <span className="n5-syl-text">
                                  <strong>
                                    Day {u.number}: {u.title}
                                  </strong>
                                  <small>{unitLabel(u)}</small>
                                </span>
                                <span className="n5-syl-steps" aria-hidden title={`${done.size} of ${steps.length} steps done`}>
                                  {steps.map((s) => (
                                    <span key={s} data-done={done.has(s) || undefined} />
                                  ))}
                                </span>
                                <span className="n5-syl-meta">
                                  {isNext ? <span className="n5-next-label">Up next</span> : p?.bestPercent != null ? <span>{Math.round(p.bestPercent)}%</span> : null}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </section>
                );
              })}
            </div>
          </section>

          <section className="n5-box">
            <h2>How each day works</h2>
            <ol className="n5-how">
              {(["learn", "drill", "practice", "speak"] as const).map((s, i) => (
                <li key={s}>
                  <span className="n5-how-icon">
                    <Icon name={STEP_ICON[s]} size={18} />
                  </span>
                  <strong>
                    {i + 1}. {STEP_INFO[s].label}
                  </strong>
                  <small>{STEP_INFO[s].blurb}</small>
                </li>
              ))}
            </ol>
            <p className="n5-muted">About an hour in all. Score 80% in Practice to pass the day. Speaking counts once you&apos;ve spoken at least three replies aloud.</p>
            <button type="button" className="n5-link" onClick={() => setGuideOpen(true)}>
              Read the full course guide
            </button>
          </section>

          <section className="n5-about">
            <h2>Good to know</h2>
            <ul>
              <li>Days 1 to 20 each teach a few kana, always shown in kana, next to an everyday conversation in your display setting. After day 20, switch Japanese display to Kana.</li>
              <li>Typed answers in kana need a Japanese keyboard: on a Mac, add the Japanese Romaji input and type ka to get か.</li>
              <li>Days 21 to 40 each add about five kanji. Kanji appear only there and in the mock test; everywhere else Japanese is in one script, never mixed.</li>
              <li>All example sentences and questions are original practice material.</li>
              <li>{course.limitation}</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

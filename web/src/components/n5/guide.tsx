"use client";

import { useEffect, useRef, useState } from "react";
import type { N5Script } from "../../../../shared/n5/contracts";
import { STEP_GUIDE, STEP_INFO, type StepId } from "@/lib/n5/steps";
import { Icon, type IconName } from "./icons";

export const GUIDE_KEY = "avc:n5:guide:v1";
export function guideSeen(): boolean {
  try {
    return localStorage.getItem(GUIDE_KEY) === "seen";
  } catch {
    return true;
  }
}
function markGuideSeen() {
  try {
    localStorage.setItem(GUIDE_KEY, "seen");
  } catch {
    /* the guide just shows again next time */
  }
}

const STEP_ICON: Record<StepId, IconName> = { learn: "book", drill: "bolt", practice: "clipboard", speak: "mic" };
const ORDER: StepId[] = ["learn", "drill", "practice", "speak"];
const SLIDES = ["Welcome", "Japanese display", "The steps", "Kana every day", "Passing"] as const;

/**
 * The course guide: a short tour shown once on the course home, and any time from
 * "How this course works". With `onScript` it also asks for the display script, and
 * with `onStart` it ends by opening the learner's next day.
 */
export function CourseGuide({
  open,
  onClose,
  script,
  onScript,
  startLabel,
  onStart,
}: {
  open: boolean;
  onClose: () => void;
  script?: N5Script | null;
  onScript?: (script: N5Script) => void;
  startLabel?: string;
  onStart?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    // Browsers without modal dialogs still show the guide, just without the backdrop.
    if (open && !el.open) {
      if (typeof el.showModal === "function") el.showModal();
      else el.setAttribute("open", "");
    }
    if (!open && el.open) {
      if (typeof el.close === "function") el.close();
      else el.removeAttribute("open");
    }
  }, [open]);
  useEffect(() => {
    if (open) heading.current?.focus();
  }, [index, open]);
  function close() {
    markGuideSeen();
    setIndex(0);
    onClose();
  }
  const last = index === SLIDES.length - 1;
  const needsScript = index === 1 && Boolean(onScript) && !script;
  return (
    <dialog
      ref={dialog}
      className="n5-guide"
      aria-labelledby="n5-guide-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="n5-guide-top">
        <span className="n5-eyebrow">
          Course guide · {index + 1} of {SLIDES.length}
        </span>
        <button type="button" className="n5-link n5-guide-skip" onClick={close}>
          {last ? "Close" : "Skip guide"}
        </button>
      </div>
      <ol className="n5-guide-dots" aria-label="Guide pages">
        {SLIDES.map((title, i) => (
          <li key={title}>
            <button type="button" aria-label={`${title}, page ${i + 1}`} aria-current={i === index ? "step" : undefined} data-done={i < index || undefined} onClick={() => setIndex(i)} />
          </li>
        ))}
      </ol>
      <div className="n5-guide-body">
        {index === 0 && (
          <>
            <h2 id="n5-guide-title" ref={heading} tabIndex={-1}>
              Welcome to your Japanese course
            </h2>
            <p className="n5-guide-lead">You&apos;ll learn JLPT N5 Japanese from the start, one class of about an hour a day: a few new kana or kanji, plus an everyday conversation or a grammar point.</p>
            <ul className="n5-guide-facts">
              <li>
                <Icon name="layers" size={18} />
                <span>
                  <strong>41 days in 5 sections</strong>
                  <small>Hiragana, katakana, grammar and words with kanji, then reading, listening and a mock test.</small>
                </span>
              </li>
              <li>
                <Icon name="type" size={18} />
                <span>
                  <strong>A little script every day</strong>
                  <small>About five new kana a day on days 1 to 20, and about five kanji a day on days 21 to 40.</small>
                </span>
              </li>
              <li>
                <Icon name="clock" size={18} />
                <span>
                  <strong>About an hour a day</strong>
                  <small>One day at a time. Run yesterday&apos;s Drill again before you start.</small>
                </span>
              </li>
            </ul>
          </>
        )}
        {index === 1 && (
          <>
            <h2 id="n5-guide-title" ref={heading} tabIndex={-1}>
              Choose how Japanese is shown
            </h2>
            <p className="n5-guide-lead">Every word and sentence appears in one script only, never mixed. You can switch any time from the course page.</p>
            {onScript ? (
              <fieldset className="n5-guide-scripts">
                <legend className="n5-visually-hidden">Japanese display</legend>
                {(["romaji", "kana"] as const).map((s) => (
                  <label key={s} data-checked={script === s}>
                    <input type="radio" name="guide-script" value={s} checked={script === s} onChange={() => onScript(s)} />
                    <strong>{s === "romaji" ? "Romaji" : "Kana"}</strong>
                    <span data-owned-japanese lang={s === "kana" ? "ja" : undefined} className="n5-guide-sample">
                      {s === "romaji" ? "konnichiwa" : "こんにちは"}
                    </span>
                    <small>{s === "romaji" ? "Japanese in Latin letters. Kana of the day still shows kana." : "Hiragana and katakana. The goal once you've done day 20."}</small>
                  </label>
                ))}
              </fieldset>
            ) : (
              <p>Romaji writes Japanese in Latin letters; kana uses hiragana and katakana. Change it from the course page.</p>
            )}
            {needsScript && <p className="n5-muted">Choose one to continue.</p>}
          </>
        )}
        {index === 2 && (
          <>
            <h2 id="n5-guide-title" ref={heading} tabIndex={-1}>
              Every day has four steps
            </h2>
            <p className="n5-guide-lead">Follow them in order. The steps build on each other, but nothing is locked.</p>
            <ol className="n5-guide-steps">
              {ORDER.map((s, i) => (
                <li key={s}>
                  <span className="n5-how-icon">
                    <Icon name={STEP_ICON[s]} size={16} />
                  </span>
                  <span>
                    <strong>
                      {i + 1}. {STEP_INFO[s].label} <small>· {STEP_INFO[s].minutes} min</small>
                    </strong>
                    <small>{STEP_GUIDE[s].why}</small>
                  </span>
                </li>
              ))}
            </ol>
            <p className="n5-muted">About an hour in all.</p>
          </>
        )}
        {index === 3 && (
          <>
            <h2 id="n5-guide-title" ref={heading} tabIndex={-1}>
              A few kana a day, and something to say
            </h2>
            <p className="n5-guide-lead">Each of days 1 to 20 pairs a few new kana with an everyday conversation, so you can use something the same day.</p>
            <ul className="n5-guide-list">
              <li>Days 1 to 13 teach hiragana, about five a day; days 14 to 19 katakana; day 20 reviews them all.</li>
              <li>Kana of the day always shows kana, even if you chose romaji. The conversation follows your display setting.</li>
              <li>After day 20, switch the display to Kana. Typed answers then need a Japanese keyboard: on a Mac, add the Japanese Romaji input and type ka to get か.</li>
              <li>Days 21 to 40 teach grammar and words, each with about five kanji of the day. Day 41 is a mock test.</li>
            </ul>
          </>
        )}
        {index === 4 && (
          <>
            <h2 id="n5-guide-title" ref={heading} tabIndex={-1}>
              Passing and progress
            </h2>
            <ul className="n5-guide-list">
              <li>
                <strong>Pass a day</strong>{" "}by scoring 80% in Practice. Retake it as often as you like.
              </li>
              <li>
                <strong>Speaking counts</strong>{" "}once you&apos;ve spoken at least three replies aloud to Haru. Typed replies are still good practice.
              </li>
              <li>
                <strong>Your progress is saved</strong>{" "}to your account, and the course page always shows what&apos;s up next.
              </li>
            </ul>
            <div className="n5-guide-first">
              <span className="n5-eyebrow">Your first session</span>
              <p>Start with Day 1: about an hour from Learn to Speak. Tomorrow, run Day 1&apos;s Drill again before Day 2.</p>
            </div>
          </>
        )}
      </div>
      <div className="n5-guide-nav">
        {index > 0 ? (
          <button type="button" onClick={() => setIndex((i) => i - 1)}>
            Back
          </button>
        ) : (
          <span />
        )}
        {!last ? (
          <button type="button" className="n5-primary" disabled={needsScript} onClick={() => setIndex((i) => i + 1)}>
            Next
          </button>
        ) : onStart ? (
          <button
            type="button"
            className="n5-primary"
            disabled={Boolean(onScript) && !script}
            onClick={() => {
              close();
              onStart();
            }}
          >
            {startLabel ?? "Start"}
          </button>
        ) : (
          <button type="button" className="n5-primary" onClick={close}>
            Got it
          </button>
        )}
      </div>
    </dialog>
  );
}

/** What to do on this step, with the reason behind its place in the day. */
export function StepGuide({ step, position, total, onGuide }: { step: StepId; position: number; total: number; onGuide?: () => void }) {
  return (
    <aside className="n5-step-guide" aria-label="What to do in this step">
      <span className="n5-how-icon" aria-hidden>
        <Icon name={STEP_ICON[step]} size={16} />
      </span>
      <div>
        <p className="n5-step-guide-title">
          Step {position} of {total}: {STEP_INFO[step].label} <span className="n5-muted">· about {STEP_INFO[step].minutes} min</span>
        </p>
        <p>{STEP_GUIDE[step].todo}</p>
        <details>
          <summary>Why this step comes here</summary>
          <p>{STEP_GUIDE[step].why}</p>
          {onGuide && (
            <button type="button" className="n5-link" onClick={onGuide}>
              How this course works
            </button>
          )}
        </details>
      </div>
    </aside>
  );
}

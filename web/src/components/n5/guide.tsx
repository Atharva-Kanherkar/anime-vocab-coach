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
const SLIDES = ["Welcome", "Japanese display", "The steps", "Kana first", "Passing"] as const;

/**
 * The course guide: a short tour shown once on the course home, and any time from
 * "How this course works". With `onScript` it also asks for the display script, and
 * with `onStart` it ends by opening the learner's next unit.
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
            <p className="n5-guide-lead">You&apos;ll learn JLPT N5 Japanese from the start: the two kana alphabets first, then grammar and words, the N5 kanji, and a mock test.</p>
            <ul className="n5-guide-facts">
              <li>
                <Icon name="layers" size={18} />
                <span>
                  <strong>34 units in 5 sections</strong>
                  <small>Kana, core grammar and words, saying more, kanji, and the exam.</small>
                </span>
              </li>
              <li>
                <Icon name="type" size={18} />
                <span>
                  <strong>Kana first</strong>
                  <small>Units 1 to 8 teach hiragana and katakana by reading words you already know.</small>
                </span>
              </li>
              <li>
                <Icon name="clock" size={18} />
                <span>
                  <strong>About 30 minutes per unit</strong>
                  <small>Do one unit a day, or at your own pace.</small>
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
                    <small>{s === "romaji" ? "Japanese in Latin letters. The kana units still show kana." : "Hiragana and katakana. The goal once you've done units 1 to 8."}</small>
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
              Every unit has up to four steps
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
            <p className="n5-muted">Kana and kanji units skip Speak.</p>
          </>
        )}
        {index === 3 && (
          <>
            <h2 id="n5-guide-title" ref={heading} tabIndex={-1}>
              Hiragana first, then everything else
            </h2>
            <p className="n5-guide-lead">The JLPT is printed in kana and kanji, so the scripts come before anything else.</p>
            <ul className="n5-guide-list">
              <li>Units 1 to 6 teach hiragana and units 7 and 8 katakana. The reading practice uses words you already know, so the only new thing is the script.</li>
              <li>Kana units always show kana, even if you chose romaji.</li>
              <li>After unit 8, switch the display to Kana. Typed answers then need a Japanese keyboard: on a Mac, add the Japanese Romaji input and type ka to get か.</li>
              <li>Units 27 to 31 teach the N5 kanji; units 32 to 34 are reading, listening and a mock test.</li>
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
                <strong>Pass a unit</strong>{" "}by scoring 80% in Practice. Retake it as often as you like.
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
              <p>Start with Unit 1: Learn, Drill and Practice take about 20 minutes. Run the Drill again the next day before Unit 2.</p>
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

/** What to do on this step, with the reason behind its place in the unit. */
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

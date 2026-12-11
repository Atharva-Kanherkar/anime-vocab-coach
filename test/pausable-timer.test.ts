import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PausableTimer } from "../src/lib/pausable-timer";

// Regression cover for issue #127: pausing the video cleared the active vocab
// card, which is exactly when a learner wants to study it.
describe("PausableTimer", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("fires after the armed delay", () => {
    const fire = vi.fn();
    const timer = new PausableTimer();
    timer.arm(1000, fire);
    vi.advanceTimersByTime(999);
    expect(fire).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(fire).toHaveBeenCalledOnce();
  });

  it("does not fire while frozen, however long the pause lasts", () => {
    const fire = vi.fn();
    const timer = new PausableTimer();
    timer.arm(1000, fire);
    vi.advanceTimersByTime(400);
    timer.freeze();
    vi.advanceTimersByTime(60_000);
    expect(fire).not.toHaveBeenCalled();
  });

  it("resumes with the time that was left, not a fresh delay", () => {
    const fire = vi.fn();
    const timer = new PausableTimer();
    timer.arm(1000, fire);
    vi.advanceTimersByTime(400);
    timer.freeze();
    vi.advanceTimersByTime(10_000);
    timer.thaw();
    vi.advanceTimersByTime(599);
    expect(fire).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(fire).toHaveBeenCalledOnce();
  });

  // A card can open on an already-paused frame, and the pause event can land
  // before the card arms its own clock. Freezing has to be a state, not an
  // event, or that card would count down while the video sat still.
  it("banks the delay when armed while already frozen", () => {
    const fire = vi.fn();
    const timer = new PausableTimer();
    timer.freeze();
    timer.arm(1000, fire);
    vi.advanceTimersByTime(30_000);
    expect(fire).not.toHaveBeenCalled();
    timer.thaw();
    vi.advanceTimersByTime(1000);
    expect(fire).toHaveBeenCalledOnce();
  });

  it("ignores repeated freezes and stray thaws", () => {
    const fire = vi.fn();
    const timer = new PausableTimer();
    timer.arm(1000, fire);
    vi.advanceTimersByTime(300);
    timer.freeze();
    timer.freeze(); // must not re-bank a shorter remainder
    vi.advanceTimersByTime(5000);
    timer.thaw();
    timer.thaw(); // must not restart the countdown
    vi.advanceTimersByTime(700);
    expect(fire).toHaveBeenCalledOnce();
  });

  it("re-arms to the new delay while frozen", () => {
    const fire = vi.fn();
    const timer = new PausableTimer();
    timer.arm(1000, fire);
    timer.freeze();
    timer.arm(4000, fire);
    timer.thaw();
    vi.advanceTimersByTime(3999);
    expect(fire).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(fire).toHaveBeenCalledOnce();
  });

  it("stays dead after clear", () => {
    const fire = vi.fn();
    const timer = new PausableTimer();
    timer.arm(1000, fire);
    timer.clear();
    expect(timer.armed).toBe(false);
    timer.thaw();
    vi.advanceTimersByTime(10_000);
    expect(fire).not.toHaveBeenCalled();
  });

  it("reports armed across a freeze so the hard cap is not re-armed", () => {
    const timer = new PausableTimer();
    timer.arm(45_000, () => {});
    timer.freeze();
    expect(timer.armed).toBe(true);
    expect(timer.frozen).toBe(true);
  });

  it("reports time left and extends a running countdown", () => {
    const fire = vi.fn();
    const timer = new PausableTimer();
    timer.arm(1000, fire);
    vi.advanceTimersByTime(400);
    expect(timer.remainingMs()).toBe(600);

    timer.extend(300);
    expect(timer.remainingMs()).toBe(900);
    vi.advanceTimersByTime(899);
    expect(fire).not.toHaveBeenCalled();
    expect(timer.remainingMs()).toBe(1);
    vi.advanceTimersByTime(1);
    expect(fire).toHaveBeenCalledOnce();
    expect(timer.remainingMs()).toBeNull();
  });

  it("clamps the reported time when the deadline has passed", () => {
    const timer = new PausableTimer();
    timer.arm(1000, vi.fn());
    vi.setSystemTime(Date.now() + 1500);
    expect(timer.remainingMs()).toBe(0);
  });

  it("reports and extends banked time without starting the clock", () => {
    const fire = vi.fn();
    const timer = new PausableTimer();
    timer.arm(1000, fire);
    vi.advanceTimersByTime(400);
    timer.freeze();
    vi.advanceTimersByTime(2000);
    expect(timer.remainingMs()).toBe(600);

    timer.extend(300);
    vi.advanceTimersByTime(2000);
    expect(timer.remainingMs()).toBe(900);
    expect(fire).not.toHaveBeenCalled();
    timer.thaw();
    vi.advanceTimersByTime(899);
    expect(fire).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(fire).toHaveBeenCalledOnce();
  });

  it.each([false, true])("clamps a large negative extension (frozen: %s)", (frozen) => {
    const fire = vi.fn();
    const timer = new PausableTimer();
    timer.arm(1000, fire);
    if (frozen) timer.freeze();

    timer.extend(-1500);
    expect(timer.remainingMs()).toBe(0);
    expect(fire).not.toHaveBeenCalled();
    if (frozen) {
      vi.advanceTimersByTime(2000);
      expect(fire).not.toHaveBeenCalled();
      timer.thaw();
    }
    vi.advanceTimersByTime(0);
    expect(fire).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(1000);
    expect(fire).toHaveBeenCalledOnce();
  });

  it("ignores extensions while disarmed, even when frozen", () => {
    const timer = new PausableTimer();
    timer.extend(500);
    expect(timer.remainingMs()).toBeNull();
    timer.freeze();
    timer.extend(500);
    expect(timer.remainingMs()).toBeNull();
    expect(timer.armed).toBe(false);
    timer.thaw();
    expect(vi.getTimerCount()).toBe(0);
  });
});

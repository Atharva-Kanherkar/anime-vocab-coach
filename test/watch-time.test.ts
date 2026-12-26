import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as storage from "../src/lib/storage";
import { isWatching, WATCH_TICK_MIN_GAP_MS } from "../src/lib/watch-time";
import { MAX_WATCH_MIN_PER_DAY } from "../web/src/lib/sync";
import type { Stats } from "../src/types";

/** In-memory chrome.storage.local. */
const local: Record<string, unknown> = {};

const T0 = Date.parse("2026-12-25T10:00:00Z");
const MIN = 60e3;

beforeEach(() => {
  for (const key of Object.keys(local)) delete local[key];
  vi.stubGlobal("chrome", {
    runtime: { id: "test", sendMessage: vi.fn(async () => undefined) },
    storage: {
      local: {
        get: vi.fn(async (keys: string[]) =>
          Object.fromEntries(keys.map((k) => [k, structuredClone(local[k])]).filter(([, v]) => v !== undefined))
        ),
        set: vi.fn(async (value: Record<string, unknown>) => {
          Object.assign(local, structuredClone(value));
        }),
      },
    },
  });
});

const watchMin = () => (local.stats as Stats | undefined)?.daily[storage.todayKey()]?.watchMin ?? 0;

describe("isWatching", () => {
  const visible = { visibilityState: "visible" as const };
  const hidden = { visibilityState: "hidden" as const };
  const playing = { paused: false, ended: false };

  it("counts a playing video in a visible tab", () => {
    expect(isWatching(playing, visible)).toBe(true);
  });

  it("does not count a paused, ended or missing video", () => {
    expect(isWatching({ paused: true, ended: false }, visible)).toBe(false);
    expect(isWatching({ paused: false, ended: true }, visible)).toBe(false);
    expect(isWatching(null, visible)).toBe(false);
  });

  it("does not count a video still playing in a background tab", () => {
    expect(isWatching(playing, hidden)).toBe(false);
  });
});

describe("content script watch timer", () => {
  it("ticks only when isWatching says the learner can see a playing video", () => {
    const content = readFileSync(fileURLToPath(new URL("../src/entries/content.ts", import.meta.url)), "utf8");
    const start = content.indexOf("function startWatchInterval(");
    const body = content.slice(start, content.indexOf("}, 60000);", start));
    const gate = body.indexOf("if (!isWatching(adapter && adapter.getVideo(), document)) return;");
    expect(gate).toBeGreaterThan(-1);
    expect(body.indexOf("storage.recordWatchTick()")).toBeGreaterThan(gate);
  });
});

describe("recordWatchTick", () => {
  it("credits one minute per tick a minute apart", async () => {
    await storage.recordWatchTick(T0);
    await storage.recordWatchTick(T0 + MIN);
    await storage.recordWatchTick(T0 + 2 * MIN);
    expect(watchMin()).toBe(3);
  });

  it("credits a minute once however many tabs tick in it", async () => {
    // Three tabs playing at once, each with its own minute timer.
    await storage.recordWatchTick(T0);
    await storage.recordWatchTick(T0 + 10e3);
    await storage.recordWatchTick(T0 + 40e3);
    expect(watchMin()).toBe(1);
    await storage.recordWatchTick(T0 + WATCH_TICK_MIN_GAP_MS);
    expect(watchMin()).toBe(2);
  });

  it("keeps counting after the clock is set back", async () => {
    await storage.recordWatchTick(T0);
    await storage.recordWatchTick(T0 - 3600e3);
    expect(watchMin()).toBe(2);
  });

  it("stops at the daily ceiling", async () => {
    const day = storage.todayKey();
    local.stats = { daily: { [day]: { met: 0, judged: 0, reviews: 0, watchMin: MAX_WATCH_MIN_PER_DAY - 1 } }, cardTimestamps: [] };
    await storage.recordWatchTick(T0);
    await storage.recordWatchTick(T0 + MIN);
    await storage.recordWatchTick(T0 + 2 * MIN);
    expect(watchMin()).toBe(MAX_WATCH_MIN_PER_DAY);
  });
});

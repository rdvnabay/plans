import { describe, expect, it } from "vitest";
import {
  clockOnDate,
  focusedMinutes,
  formatCountdown,
  getFocusTimerView,
  normalizeFocusTimer,
  pauseFocusTimer,
  resumeFocusTimer,
} from "./focus-timer";

const dateKey = "2026-10-17";
const block = { id: "a", start: "09:00", end: "10:00" };
const at = (hours: number, minutes: number, seconds = 0) => new Date(2026, 9, 17, hours, minutes, seconds).getTime();

describe("odak sayacı", () => {
  it("plan saatinde kendiliğinden işler", () => {
    expect(getFocusTimerView(block, dateKey, null, at(9, 15))).toEqual({
      totalSeconds: 3600,
      elapsedSeconds: 900,
      remainingSeconds: 2700,
      paused: false,
      finished: false,
    });
    expect(getFocusTimerView(block, dateKey, null, at(10, 0))?.finished).toBe(true);
  });

  it("duraklatınca donar, devam edince kaldığı yerden sürer ve bitiş ileri kayar", () => {
    const paused = pauseFocusTimer(null, dateKey, "a", at(9, 15));
    expect(getFocusTimerView(block, dateKey, paused, at(9, 45))).toMatchObject({
      remainingSeconds: 2700,
      paused: true,
    });

    const resumed = resumeFocusTimer(paused, at(9, 45));
    expect(getFocusTimerView(block, dateKey, resumed, at(9, 50))).toMatchObject({
      remainingSeconds: 2400,
      paused: false,
    });
    // Planın saatteki bitişi geçse de 30 dk duraklatıldığı için sayaç sürer.
    expect(getFocusTimerView(block, dateKey, resumed, at(10, 20))).toMatchObject({
      remainingSeconds: 600,
      finished: false,
    });
  });

  it("başka plana ya da güne ait durumu yok sayar", () => {
    const paused = pauseFocusTimer(null, dateKey, "b", at(9, 15));
    expect(getFocusTimerView(block, dateKey, paused, at(9, 30))?.paused).toBe(false);
    expect(pauseFocusTimer(paused, dateKey, "a", at(9, 20))).toEqual({
      dateKey,
      blockId: "a",
      pausedAt: at(9, 20),
      pausedMs: 0,
    });
  });

  it("saatsiz planda görünüm yok", () => {
    expect(getFocusTimerView({ id: "x" }, dateKey, null, at(9, 0))).toBeNull();
    expect(clockOnDate("bozuk", "09:00")).toBeNull();
  });

  it("odak süresini dakikaya yuvarlar", () => {
    expect(focusedMinutes({ elapsedSeconds: 0 })).toBe(1);
    expect(focusedMinutes({ elapsedSeconds: 1830 })).toBe(31);
  });

  it("kalan süreyi biçimler", () => {
    expect(formatCountdown(3725)).toBe("1:02:05");
    expect(formatCountdown(2700)).toBe("45:00");
    expect(formatCountdown(-5)).toBe("00:00");
  });

  it("cihaz verisini doğrular", () => {
    expect(normalizeFocusTimer({ dateKey, blockId: "a", pausedAt: 5, pausedMs: -3 })).toEqual({
      dateKey,
      blockId: "a",
      pausedAt: 5,
      pausedMs: 0,
    });
    expect(normalizeFocusTimer({ blockId: "a" })).toBeNull();
  });
});

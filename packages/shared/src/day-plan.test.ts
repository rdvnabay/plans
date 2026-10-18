import { describe, expect, it } from "vitest";
import {
  findFreeGaps,
  findOverlappingBlock,
  formatClock,
  formatDuration,
  formatDurationCompact,
  formatTarget,
  getCurrentAndNextBlock,
  getPlannedMinutes,
  getWeekDateKeys,
  isTimed,
  normalizeDayPlan,
  parseClock,
  sortBlocks,
  suggestBlockStart,
  type DayPlanData,
  type PlanBlock,
} from "./day-plan";

const block = (id: string, start: string, end: string, done = false): PlanBlock => ({
  id,
  start,
  end,
  title: id,
  category: "Genel",
  done,
});

const plan = (activities: PlanBlock[]): DayPlanData => ({ wake: "07:00", sleep: "23:00", activities });

describe("saat dönüşümleri", () => {
  it("geçerli saati dakikaya çevirir, geçersizi reddeder", () => {
    expect(parseClock("09:30")).toBe(570);
    expect(parseClock("24:00")).toBeNull();
    expect(parseClock("9:30")).toBeNull();
  });

  it("dakikayı gün sınırına kırparak biçimlendirir", () => {
    expect(formatClock(570)).toBe("09:30");
    expect(formatClock(-10)).toBe("00:00");
    expect(formatClock(2000)).toBe("23:59");
  });

  it("kısa süre biçimi dar kutulara sığar", () => {
    expect(formatDurationCompact(45)).toBe("45 dk");
    expect(formatDurationCompact(120)).toBe("2 sa");
    expect(formatDurationCompact(935)).toBe("15,6 sa");
  });

  it("süreyi Türkçe biçimlendirir", () => {
    expect(formatDuration(45)).toBe("45 dk");
    expect(formatDuration(120)).toBe("2 sa");
    expect(formatDuration(75)).toBe("1 sa 15 dk");
  });
});

describe("blok hesapları", () => {
  const blocks = [block("a", "09:00", "10:00"), block("b", "13:00", "13:45", true), block("c", "15:00", "16:00")];

  it("planlanan toplam süreyi hesaplar", () => {
    expect(getPlannedMinutes(blocks)).toBe(165);
  });

  it("çakışmayı bulur, düzenlenen bloğu hariç tutar", () => {
    expect(findOverlappingBlock(blocks, 570, 600)?.id).toBe("a");
    expect(findOverlappingBlock(blocks, 570, 600, "a")).toBeUndefined();
    expect(findOverlappingBlock(blocks, 600, 660)).toBeUndefined();
  });

  it("süren ve sıradaki tamamlanmamış bloğu bulur", () => {
    expect(getCurrentAndNextBlock(blocks, 9 * 60 + 30)).toEqual({ current: blocks[0], next: blocks[2] });
    expect(getCurrentAndNextBlock(blocks, 17 * 60)).toEqual({ current: undefined, next: undefined });
  });

  it("boş aralıkları uyanış ve yatış sınırları içinde bulur", () => {
    expect(findFreeGaps(plan(blocks), 60)).toEqual([
      { start: 420, end: 540 },
      { start: 600, end: 780 },
      { start: 825, end: 900 },
      { start: 960, end: 1380 },
    ]);
  });

  it("öneriyi çeyrek saate yuvarlar ve çakışmadan kaçırır", () => {
    expect(suggestBlockStart(plan(blocks), 8 * 60 + 50)).toBe(10 * 60);
    expect(suggestBlockStart(plan([]), 5 * 60)).toBe(7 * 60);
  });
});

describe("tarih yardımcıları", () => {
  it("haftayı pazartesiden başlatır", () => {
    const week = getWeekDateKeys("2026-10-16");
    expect(week[0]).toBe("2026-10-12");
    expect(week[6]).toBe("2026-10-18");
  });
});

describe("normalizeDayPlan", () => {
  it("bozuk kayıtları ayıklar ve varsayılanları uygular", () => {
    const result = normalizeDayPlan({
      wake: "x",
      activities: [block("ok", "10:00", "11:00"), { id: 1 }, { ...block("bad", "25:00", "26:00") }],
    });
    expect(result.wake).toBe("07:00");
    expect(result.activities.map(item => item.id)).toEqual(["ok"]);
  });

  it("geçersiz girdide boş plan döner", () => {
    expect(normalizeDayPlan(null).activities).toEqual([]);
  });
});

describe("gün içinde planları ve hedefler", () => {
  const reading: PlanBlock = {
    id: "r",
    title: "Kitap: Son İmparatorluk",
    category: "Kitaplar",
    link: { module: "library", refId: "book-1", label: "Son İmparatorluk" },
    target: { unit: "pages", value: 20 },
  };
  const timed = block("t", "09:00", "10:00");

  it("saatsiz planı en sona sıralar, süreye ve boşluklara katmaz", () => {
    expect(sortBlocks([reading, timed]).map(item => item.id)).toEqual(["t", "r"]);
    expect(getPlannedMinutes([reading, timed])).toBe(60);
    expect(findOverlappingBlock([reading], 0, 1439)).toBeUndefined();
    expect(isTimed(reading)).toBe(false);
  });

  it("tamamlanmamış ilk gün içinde planını ayrıca döndürür", () => {
    expect(getCurrentAndNextBlock([reading, timed], 12 * 60)).toEqual({ anytime: reading });
  });

  it("hedefi Türkçe biçimlendirir", () => {
    expect(formatTarget({ unit: "pages", value: 20 })).toBe("20 sayfa");
    expect(formatTarget({ unit: "questions", value: 40 })).toBe("40 soru");
  });

  it("bağlantı ve hedefi korur, bozuk olanları ayıklar", () => {
    const result = normalizeDayPlan({
      activities: [
        reading,
        { ...reading, id: "bad-target", target: { unit: "pages", value: -5 }, link: { module: "unknown" } },
        { id: "half", title: "Yarım saat", start: "09:00" },
      ],
    });
    expect(result.activities.map(item => item.id)).toEqual(["r", "bad-target"]);
    expect(result.activities[0]).toMatchObject({ link: reading.link, target: reading.target });
    expect(result.activities[1]?.target).toBeUndefined();
    expect(result.activities[1]?.link).toBeUndefined();
  });
});

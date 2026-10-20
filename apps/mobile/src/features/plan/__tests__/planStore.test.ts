import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import { isUuid, recurringInstanceId, toUuid } from "@personalhub/shared";
import { mobileApi } from "@/api/client";
import {
  clearPlanStore,
  planActions,
  recurringActions,
  resetPlanStoreForTests,
  useDayPlans,
} from "@/features/plan/planStore";
import { dismissPlanSyncFailures, flushPlanSync, getPlanSyncFailures } from "@/features/plan/planSync";

type MockDay = {
  date: string;
  wakeTime: string;
  sleepTime: string;
  activities: Record<string, unknown>[];
  updatedAt: string | null;
  handledRecurringPlanIds: string[];
  version: number;
};

/** Bellek içi sahte sunucu; `online` false iken her istek ağ hatası verir. */
const mockServer = {
  online: true,
  days: new Map<string, MockDay>(),
  rules: [] as Record<string, unknown>[],
};

jest.mock("@/api/client", () => {
  class MobileApiError extends Error {
    status?: number;
    constructor(message: string, mockStatus?: number) {
      super(message);
      this.status = mockStatus;
    }
  }
  const guard = () => {
    if (!mockServer.online) throw new MobileApiError("Sunucuya ulaşılamadı.");
  };
  return {
    MobileApiError,
    mobileApi: {
      getDailyTimelineDay: jest.fn(async (date: string) => {
        guard();
        return { data: mockServer.days.get(date) ?? null };
      }),
      saveDailyTimelineDay: jest.fn(async (date: string, payload: Record<string, unknown>) => {
        guard();
        const currentVersion = mockServer.days.get(date)?.version ?? 0;
        if (typeof payload.expectedVersion === "number" && payload.expectedVersion !== currentVersion) {
          throw new MobileApiError("Kayıt başka bir yerde değişti.", 409);
        }
        const day: MockDay = {
          version: currentVersion + 1,
          date,
          wakeTime: payload.wakeTime as string,
          sleepTime: payload.sleepTime as string,
          activities: (payload.activities as Record<string, unknown>[]).map(item => ({
            ...item,
            isRecurringInstance: false,
          })),
          updatedAt: "2026-10-17T10:00:00Z",
          handledRecurringPlanIds: (payload.handledRecurringPlanIds as string[]) ?? [],
        };
        mockServer.days.set(date, day);
        return { data: day };
      }),
      getRecurringPlans: jest.fn(async () => {
        guard();
        return { data: mockServer.rules };
      }),
      createRecurringPlan: jest.fn(async (payload: Record<string, unknown>) => {
        guard();
        mockServer.rules.push(payload);
        return {};
      }),
      updateRecurringPlan: jest.fn(async () => {
        guard();
        return {};
      }),
      deleteRecurringPlan: jest.fn(async () => {
        guard();
        return {};
      }),
    },
  };
});

const api = jest.mocked(mobileApi);

// 2026-10-19 Pazartesi … 2026-10-25 Pazar.
const week = ["2026-10-19", "2026-10-20", "2026-10-21", "2026-10-22", "2026-10-23", "2026-10-24", "2026-10-25"];
const draft = { title: "Sabah koşusu", category: "Genel", start: "07:00", end: "07:45" };

/** Bekleyen gönderimi olan gün sunucudan çekilmez; `minDayFetches` bu yüzden 7'den az olabilir. */
async function renderWeek(minDayFetches = 7) {
  const hook = await renderHook(() => useDayPlans(week));
  await waitFor(() => expect(api.getDailyTimelineDay.mock.calls.length).toBeGreaterThanOrEqual(minDayFetches));
  await waitFor(() => expect(api.getRecurringPlans).toHaveBeenCalled());
  return hook;
}

function titlesOn(plans: Record<string, { activities: { title: string }[] }>, dateKey: string) {
  return plans[dateKey]!.activities.map(block => block.title);
}

async function storedDay(dateKey: string) {
  return JSON.parse((await AsyncStorage.getItem(`personalhub.mobile.timeline.${dateKey}`)) ?? "null");
}

async function flush() {
  await act(() => flushPlanSync());
}

describe("planStore tekrarlayan planlar", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    mockServer.online = true;
    mockServer.days.clear();
    mockServer.rules = [];
    jest.clearAllMocks();
    resetPlanStoreForTests();
  });

  it("seçili hafta günlerinde planı kendiliğinden gösterir, günlere yazmaz", async () => {
    const { result } = await renderWeek();
    await act(() => recurringActions.create("2026-10-19", draft, [1, 3, 5]));

    expect(titlesOn(result.current, "2026-10-19")).toEqual(["Sabah koşusu"]);
    expect(titlesOn(result.current, "2026-10-20")).toEqual([]);
    expect(titlesOn(result.current, "2026-10-23")).toEqual(["Sabah koşusu"]);
    expect(await storedDay("2026-10-21")).toBeNull();
  });

  it("tamamlanan örnek o gün için kalıcılaşır, diğer günler etkilenmez", async () => {
    const { result } = await renderWeek();
    await act(() => recurringActions.create("2026-10-19", draft, [1, 3]));
    const ruleId = result.current["2026-10-21"]!.activities[0]!.recurringId!;
    await act(() => planActions.toggleDone("2026-10-21", recurringInstanceId(ruleId, "2026-10-21")));

    expect(result.current["2026-10-21"]!.activities[0]!.done).toBe(true);
    expect(result.current["2026-10-19"]!.activities[0]!.done).toBeFalsy();
    const stored = await storedDay("2026-10-21");
    expect(stored.activities).toEqual([expect.objectContaining({ title: "Sabah koşusu", done: true })]);
  });

  it("yalnızca bu gün silinen örnek geri gelmez; tekrar diğer günlerde sürer", async () => {
    const { result } = await renderWeek();
    await act(() => recurringActions.create("2026-10-19", draft, [1, 3]));
    const instance = result.current["2026-10-21"]!.activities[0]!;
    await act(() => planActions.removeBlock("2026-10-21", instance.id));

    expect(titlesOn(result.current, "2026-10-21")).toEqual([]);
    expect(titlesOn(result.current, "2026-10-19")).toEqual(["Sabah koşusu"]);
  });

  it("bu ve sonraki günler düzenlemesi önceki günleri korur", async () => {
    const { result } = await renderWeek();
    await act(() => recurringActions.create("2026-10-19", draft, [1, 3, 5]));
    const instance = result.current["2026-10-21"]!.activities[0]!;
    await act(() => recurringActions.updateFrom("2026-10-21", instance, { ...draft, title: "Yürüyüş" }, [3, 5, 7]));

    expect(titlesOn(result.current, "2026-10-19")).toEqual(["Sabah koşusu"]);
    expect(titlesOn(result.current, "2026-10-21")).toEqual(["Yürüyüş"]);
    expect(titlesOn(result.current, "2026-10-25")).toEqual(["Yürüyüş"]);
  });

  it("tekrar bu günden itibaren silinince önceki günler kalır", async () => {
    const { result } = await renderWeek();
    await act(() => recurringActions.create("2026-10-19", draft, [1, 3, 5]));
    const instance = result.current["2026-10-21"]!.activities[0]!;
    await act(() => recurringActions.removeFrom("2026-10-21", instance));

    expect(titlesOn(result.current, "2026-10-19")).toEqual(["Sabah koşusu"]);
    expect(titlesOn(result.current, "2026-10-21")).toEqual([]);
    expect(titlesOn(result.current, "2026-10-23")).toEqual([]);
  });

  it("seri düzenlemede kalıcı örneğin kimliği korunur (sunucuyla aynı kalır)", async () => {
    const { result } = await renderWeek();
    await act(() => recurringActions.create("2026-10-19", draft, [1, 3, 5]));
    const instance = result.current["2026-10-21"]!.activities[0]!;
    await act(() => planActions.toggleDone("2026-10-21", instance.id));
    const completed = result.current["2026-10-21"]!.activities[0]!;
    await act(() => recurringActions.updateFrom("2026-10-21", completed, { ...draft, title: "Yürüyüş" }, [3, 5]));

    expect(result.current["2026-10-21"]!.activities).toEqual([
      expect.objectContaining({ id: completed.id, title: "Yürüyüş", done: true }),
    ]);
    expect(result.current["2026-10-21"]!.activities[0]!.recurringId).not.toBe(instance.recurringId);
  });

  it("bu gün tekrardan çıkarılınca tamamlanmış örnek tekil plan olarak kalır", async () => {
    const { result } = await renderWeek();
    await act(() => recurringActions.create("2026-10-19", draft, [1, 3, 5]));
    const instance = result.current["2026-10-21"]!.activities[0]!;
    await act(() => planActions.toggleDone("2026-10-21", instance.id));
    await act(() =>
      recurringActions.updateFrom(
        "2026-10-21",
        result.current["2026-10-21"]!.activities[0]!,
        { ...draft, title: "Yürüyüş" },
        [5]
      )
    );

    const [kept] = result.current["2026-10-21"]!.activities;
    expect(kept).toMatchObject({ id: instance.id, title: "Sabah koşusu", done: true });
    expect(kept!.recurringId).toBeUndefined();
    expect(titlesOn(result.current, "2026-10-23")).toEqual(["Yürüyüş"]);
  });

  it("tekrar silinince bu günün tamamlanmış kaydı kalır", async () => {
    const { result } = await renderWeek();
    await act(() => recurringActions.create("2026-10-19", draft, [1, 3, 5]));
    const instance = result.current["2026-10-21"]!.activities[0]!;
    await act(() => planActions.toggleDone("2026-10-21", instance.id));
    await act(() => recurringActions.removeFrom("2026-10-21", result.current["2026-10-21"]!.activities[0]!));

    expect(result.current["2026-10-21"]!.activities).toEqual([
      expect.objectContaining({ id: instance.id, title: "Sabah koşusu", done: true }),
    ]);
    expect(result.current["2026-10-21"]!.activities[0]!.recurringId).toBeUndefined();
    expect(titlesOn(result.current, "2026-10-23")).toEqual([]);
  });

  it("tekrar bitince günün planı örneğin kimliğiyle kalır ve bu kimlik sunucuya da gönderilir", async () => {
    const { result } = await renderWeek();
    await act(() => recurringActions.create("2026-10-19", draft, [1, 3, 5]));
    const instance = result.current["2026-10-21"]!.activities[0]!;
    await act(() => recurringActions.updateFrom("2026-10-21", instance, { ...draft, title: "Son koşu" }, []));
    await flush();

    expect(result.current["2026-10-21"]!.activities).toEqual([
      expect.objectContaining({ id: instance.id, title: "Son koşu" }),
    ]);
    expect(api.updateRecurringPlan).toHaveBeenCalledWith(
      instance.recurringId,
      "2026-10-21",
      expect.objectContaining({ weekdays: [], singleActivityId: instance.id })
    );
  });

  it("tekil planı tekrara dönüştürür", async () => {
    const { result } = await renderWeek();
    await act(() => planActions.addBlock("2026-10-19", draft));
    const single = result.current["2026-10-19"]!.activities[0]!;
    await act(() => recurringActions.create("2026-10-19", draft, [1, 2], { replaceBlockId: single.id }));

    expect(result.current["2026-10-19"]!.activities).toEqual([
      expect.objectContaining({ title: "Sabah koşusu", recurringId: expect.any(String) }),
    ]);
    expect(titlesOn(result.current, "2026-10-20")).toEqual(["Sabah koşusu"]);
  });
});

describe("planStore sunucu eşitlemesi", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    mockServer.online = true;
    mockServer.days.clear();
    mockServer.rules = [];
    jest.clearAllMocks();
    resetPlanStoreForTests();
  });

  it("setDone art arda çağrılınca tamamlanmayı geri almaz", async () => {
    const { result } = await renderWeek();
    await act(() =>
      planActions.addBlock("2026-10-19", { title: "Odak", category: "Çalışma", start: "10:00", end: "11:00" })
    );
    const id = result.current["2026-10-19"]!.activities[0]!.id;
    await act(() => planActions.setDone("2026-10-19", id, true));
    await act(() => planActions.setDone("2026-10-19", id, true));

    expect(result.current["2026-10-19"]!.activities[0]!.done).toBe(true);
  });

  it("değişiklikleri UUID kimlikle sunucuya gönderir", async () => {
    const { result } = await renderWeek();
    await act(() =>
      planActions.addBlock("2026-10-19", {
        title: "Kitap: Son İmparatorluk",
        category: "Kitaplar",
        link: { module: "library", refId: "b1", label: "Son İmparatorluk" },
        target: { unit: "pages", value: 20 },
      })
    );
    const id = result.current["2026-10-19"]!.activities[0]!.id;
    await act(() => planActions.toggleDone("2026-10-19", id));
    await flush();

    expect(isUuid(id)).toBe(true);
    expect(mockServer.days.get("2026-10-19")?.activities).toEqual([
      expect.objectContaining({
        id,
        title: "Kitap: Son İmparatorluk",
        type: "reading",
        start: null,
        end: null,
        status: "completed",
        sourceModuleKey: "library",
        sourceRecordId: "b1",
        sourceLabel: "Son İmparatorluk",
        targetUnit: "pages",
        targetValue: 20,
        category: "Kitaplar",
      }),
    ]);
  });

  it("tekrar kuralını aynı kimlikle gönderir; bölmede yeni kuralın kimliğini ve ardından günü gönderir", async () => {
    const { result } = await renderWeek();
    await act(() => recurringActions.create("2026-10-19", draft, [1, 3, 5]));
    const instance = result.current["2026-10-21"]!.activities[0]!;
    await act(() => recurringActions.updateFrom("2026-10-21", instance, { ...draft, title: "Yürüyüş" }, [3]));
    await flush();

    expect(api.createRecurringPlan).toHaveBeenCalledWith(
      expect.objectContaining({
        id: instance.recurringId,
        title: "Sabah koşusu",
        weekdays: [1, 3, 5],
        startDate: "2026-10-19",
        start: "07:00",
      })
    );
    const newRuleId = result.current["2026-10-21"]!.activities[0]!.recurringId;
    expect(newRuleId).not.toBe(instance.recurringId);
    expect(api.updateRecurringPlan).toHaveBeenCalledWith(
      instance.recurringId,
      "2026-10-21",
      expect.objectContaining({ title: "Yürüyüş", weekdays: [3], newPlanId: newRuleId })
    );
    const updateOrder = api.updateRecurringPlan.mock.invocationCallOrder[0]!;
    const dayOrder = api.saveDailyTimelineDay.mock.invocationCallOrder.at(-1)!;
    expect(dayOrder).toBeGreaterThan(updateOrder);
  });

  it("sunucudaki günü ve tekrar kurallarını çeker", async () => {
    const ruleId = "11111111-1111-4111-8111-111111111111";
    mockServer.days.set("2026-10-20", {
      date: "2026-10-20",
      wakeTime: "06:30",
      sleepTime: "22:30",
      activities: [
        {
          id: "22222222-2222-4222-8222-222222222222",
          title: "TYT Matematik çalışması",
          type: "study",
          start: "09:00",
          end: "10:00",
          status: "completed",
          sourceModuleKey: "exams",
          sourceRecordId: "math",
          sourceLabel: "TYT Matematik",
          examType: "tyt",
          isRecurringInstance: false,
        },
        {
          id: "33333333-3333-4333-8333-333333333333",
          title: "Sunucu örneği",
          type: "sport",
          status: "planned",
          recurringPlanId: ruleId,
          isRecurringInstance: true,
        },
      ],
      updatedAt: "2026-10-17T10:00:00Z",
      handledRecurringPlanIds: [],
      version: 1,
    });
    mockServer.rules = [
      {
        id: ruleId,
        title: "Yüzme",
        type: "sport",
        start: "18:00",
        end: "19:00",
        weekdays: [3],
        startDate: "2026-10-19",
        endDate: null,
      },
    ];

    const { result } = await renderWeek();

    await waitFor(() => expect(titlesOn(result.current, "2026-10-20")).toEqual(["TYT Matematik çalışması"]));
    expect(result.current["2026-10-20"]).toMatchObject({ wake: "06:30", sleep: "22:30" });
    expect(result.current["2026-10-20"]!.activities[0]).toMatchObject({
      done: true,
      category: "Sınav hazırlığı",
      link: { module: "exams", refId: "math", label: "TYT Matematik", examType: "tyt" },
    });
    await waitFor(() => expect(titlesOn(result.current, "2026-10-21")).toEqual(["Yüzme"]));
  });

  it("başka cihazda değişen günü birleştirip tekrar gönderir (çakışmada veri kaybolmaz)", async () => {
    const { result } = await renderWeek();
    await act(() => planActions.addBlock("2026-10-19", { ...draft, title: "Ortak plan" }));
    await flush();
    const shared = mockServer.days.get("2026-10-19")!;
    expect(shared.version).toBe(1);

    // Tablet aynı güne plan ekledi (sunucu sürümü 2); bu cihaz bundan habersiz kendi planını ekliyor.
    mockServer.days.set("2026-10-19", {
      ...shared,
      version: 2,
      activities: [
        ...shared.activities,
        {
          id: "44444444-4444-4444-8444-444444444444",
          title: "Tabletten",
          type: "other",
          category: "Genel",
          status: "planned",
          isRecurringInstance: false,
        },
      ],
    });
    await act(() =>
      planActions.addBlock("2026-10-19", { ...draft, title: "Telefondan", start: "09:00", end: "09:30" })
    );
    await flush();

    const expected = ["Ortak plan", "Telefondan", "Tabletten"];
    expect(mockServer.days.get("2026-10-19")!.activities.map(item => item.title)).toEqual(expected);
    expect(mockServer.days.get("2026-10-19")!.version).toBe(3);
    expect(titlesOn(result.current, "2026-10-19")).toEqual(expected);
  });

  it("çevrimdışıyken değişikliği kuyrukta tutar, bağlantı gelince gönderir", async () => {
    const { result } = await renderWeek();
    mockServer.online = false;
    await act(() => planActions.addBlock("2026-10-22", draft));
    await flush();

    expect(mockServer.days.has("2026-10-22")).toBe(false);
    expect(titlesOn(result.current, "2026-10-22")).toEqual(["Sabah koşusu"]);
    expect(JSON.parse((await AsyncStorage.getItem("personalhub.mobile.planSync.outbox")) ?? "[]")).toEqual([
      { kind: "day", dateKey: "2026-10-22" },
    ]);

    mockServer.online = true;
    await flush();
    expect(mockServer.days.get("2026-10-22")?.activities).toHaveLength(1);
  });

  it("kalıcı olarak reddedilen gönderim kuyruğu tıkamaz", async () => {
    await renderWeek();
    const { MobileApiError } = jest.requireMock<typeof import("@/api/client")>("@/api/client");
    api.saveDailyTimelineDay.mockRejectedValueOnce(new MobileApiError("Geçersiz", 400));
    await act(() => planActions.addBlock("2026-10-19", draft));
    await act(() => planActions.addBlock("2026-10-20", { ...draft, title: "Akşam" }));
    await flush();

    expect(mockServer.days.has("2026-10-19")).toBe(false);
    expect(mockServer.days.get("2026-10-20")?.activities).toHaveLength(1);
    // Reddedilen gönderim kaybolmaz: cihazdaki haliyle saklanır, bildirim kapatılınca silinir.
    expect(await getPlanSyncFailures()).toEqual([
      expect.objectContaining({
        op: { kind: "day", dateKey: "2026-10-19" },
        status: 400,
        day: expect.objectContaining({ activities: [expect.objectContaining({ title: "Sabah koşusu" })] }),
      }),
    ]);
    await act(() => dismissPlanSyncFailures());
    expect(await getPlanSyncFailures()).toEqual([]);
  });

  it("birleştirme sırasında cihazda yapılan değişiklik başka cihazın planını silmez", async () => {
    const { result } = await renderWeek();
    await act(() => planActions.addBlock("2026-10-19", { ...draft, title: "Ortak plan" }));
    await flush();
    const shared = mockServer.days.get("2026-10-19")!;
    mockServer.days.set("2026-10-19", {
      ...shared,
      version: 2,
      activities: [
        ...shared.activities,
        {
          id: "44444444-4444-4444-8444-444444444444",
          title: "Tabletten",
          type: "other",
          category: "Genel",
          status: "planned",
          isRecurringInstance: false,
        },
      ],
    });
    // Çakışmada sunucu hali çekilirken kullanıcı bir plan daha ekliyor: birleşik hal bu yüzden yazılamıyor.
    const original = api.getDailyTimelineDay.getMockImplementation()!;
    api.getDailyTimelineDay.mockImplementationOnce(async date => {
      await planActions.addBlock("2026-10-19", { ...draft, title: "Araya giren", start: "12:00", end: "12:30" });
      return original(date);
    });
    await act(() =>
      planActions.addBlock("2026-10-19", { ...draft, title: "Telefondan", start: "09:00", end: "09:30" })
    );
    await flush();

    const titles = mockServer.days.get("2026-10-19")!.activities.map(item => item.title);
    expect(titles).toEqual(expect.arrayContaining(["Ortak plan", "Telefondan", "Araya giren", "Tabletten"]));
    expect(titles).toHaveLength(4);
    await waitFor(() => expect(titlesOn(result.current, "2026-10-19")).toHaveLength(4));
  });

  it("eşitleme öncesinden kalan cihaz verisini bir kez gönderir", async () => {
    await AsyncStorage.setItem(
      "personalhub.mobile.timeline.2026-10-19",
      JSON.stringify({
        wake: "07:00",
        sleep: "23:00",
        activities: [{ id: "lz3k-abc8", title: "Eski plan", category: "Genel" }],
      })
    );
    await renderWeek(6);
    await flush();

    expect(mockServer.days.get("2026-10-19")?.activities).toEqual([
      expect.objectContaining({ id: toUuid("lz3k-abc8"), title: "Eski plan" }),
    ]);
    expect(await AsyncStorage.getItem("personalhub.mobile.planSync.migrated")).toBe("1");
  });

  it("çıkışta cihazdaki plan verisini ve kuyruğu siler", async () => {
    const { result, rerender } = await renderWeek();
    mockServer.online = false;
    await act(() => planActions.addBlock("2026-10-19", draft));
    await act(() => clearPlanStore());
    await rerender({});

    expect(await AsyncStorage.getItem("personalhub.mobile.timeline.2026-10-19")).toBeNull();
    expect(await AsyncStorage.getItem("personalhub.mobile.planSync.outbox")).toBeNull();
    await waitFor(() => expect(titlesOn(result.current, "2026-10-19")).toEqual([]));
  });
});

import { act, fireEvent, render, screen } from "@testing-library/react-native";
import type { PlanBlock } from "@personalhub/shared";
import { FocusCard } from "@/features/today/FocusCard";

const block: PlanBlock = { id: "a", start: "09:00", end: "10:00", title: "Matematik", category: "Sınav hazırlığı" };
const dateKey = "2026-10-17";

const handlers = () => ({
  dateKey,
  timer: null,
  onPause: jest.fn(),
  onResume: jest.fn(),
  onFinish: jest.fn(),
  onComplete: jest.fn(),
  onPlan: jest.fn(),
  onOpenPlan: jest.fn(),
  onPlanTomorrow: jest.fn(),
});

describe("FocusCard odak sayacı", () => {
  beforeEach(() => jest.useFakeTimers({ now: new Date(2026, 9, 17, 9, 15, 0) }));
  afterEach(() => jest.useRealTimers());

  it("başlangıç saati gelen planda saniyelik geri sayım gösterir; saat aralığı bir kez yazılır", async () => {
    await render(<FocusCard current={block} nowMinutes={9 * 60 + 15} hasBlocks {...handlers()} />);

    expect(screen.getByText("ŞU AN · 09:00–10:00")).toBeOnTheScreen();
    expect(screen.getAllByText("09:00–10:00", { exact: false })).toHaveLength(1);
    expect(screen.getByRole("timer")).toHaveTextContent("45:00");

    await act(() => jest.advanceTimersByTime(1000));
    expect(screen.getByRole("timer")).toHaveTextContent("44:59");
  });

  it("duraklatır ve erken bitirirken odakta geçen süreyi verir", async () => {
    const actions = handlers();
    await render(<FocusCard current={block} nowMinutes={9 * 60 + 15} hasBlocks {...actions} />);

    await fireEvent.press(screen.getByRole("button", { name: "Duraklat" }));
    expect(actions.onPause).toHaveBeenCalledWith(block);

    await fireEvent.press(screen.getByRole("button", { name: "Bitir" }));
    expect(actions.onFinish).toHaveBeenCalledWith(block, 15);
  });

  it("duraklatılmışken sayaç durur ve devam ettirilebilir", async () => {
    const actions = handlers();
    const timer = { dateKey, blockId: "a", pausedAt: new Date(2026, 9, 17, 9, 10).getTime(), pausedMs: 0 };
    await render(<FocusCard current={block} nowMinutes={9 * 60 + 15} hasBlocks {...actions} timer={timer} />);

    expect(screen.getByText("DURAKLATILDI")).toBeOnTheScreen();
    expect(screen.getByRole("timer")).toHaveTextContent("50:00");
    await act(() => jest.advanceTimersByTime(5000));
    expect(screen.getByRole("timer")).toHaveTextContent("50:00");

    await fireEvent.press(screen.getByRole("button", { name: "Devam et" }));
    expect(actions.onResume).toHaveBeenCalled();
  });
});

describe("FocusCard", () => {
  it("sıradaki bloğa kalan süreyi gösterir", async () => {
    await render(<FocusCard next={block} nowMinutes={8 * 60} hasBlocks {...handlers()} />);

    expect(screen.getByText("SIRADAKİ · 09:00")).toBeOnTheScreen();
    expect(screen.getByText("1 sa sonra başlıyor", { exact: false })).toBeOnTheScreen();
  });

  it("plan yoksa planlamaya yönlendirir", async () => {
    const actions = handlers();
    await render(<FocusCard nowMinutes={600} hasBlocks={false} {...actions} />);

    await fireEvent.press(screen.getByRole("button", { name: "Plan ekle" }));

    expect(actions.onPlan).toHaveBeenCalled();
  });
});

describe("FocusCard gün içinde planları", () => {
  const reading: PlanBlock = {
    id: "r",
    title: "Kitap: Son İmparatorluk",
    category: "Kitaplar",
    target: { unit: "pages", value: 20 },
  };

  it("uzak bir saatli plan varken önce gün içinde planını hedefiyle gösterir", async () => {
    const actions = handlers();
    await render(<FocusCard next={block} anytime={reading} nowMinutes={6 * 60} hasBlocks {...actions} />);

    expect(screen.getByText("GÜN İÇİNDE")).toBeOnTheScreen();
    expect(screen.getByText("Hedef: 20 sayfa")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Tamamladım" }));
    expect(actions.onComplete).toHaveBeenCalledWith(reading);
  });

  it("saatli plan yaklaşınca onu öne alır", async () => {
    await render(<FocusCard next={block} anytime={reading} nowMinutes={8 * 60 + 30} hasBlocks {...handlers()} />);
    expect(screen.getByText("SIRADAKİ · 09:00")).toBeOnTheScreen();
  });
});

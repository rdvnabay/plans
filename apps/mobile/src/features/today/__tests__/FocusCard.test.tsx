import { fireEvent, render, screen } from "@testing-library/react-native";
import type { PlanBlock } from "@personalhub/shared";
import { FocusCard } from "@/features/today/FocusCard";

const block: PlanBlock = { id: "a", start: "09:00", end: "10:00", title: "Matematik", category: "Sınav hazırlığı" };

const handlers = () => ({ onComplete: jest.fn(), onPlan: jest.fn(), onOpenPlan: jest.fn() });

describe("FocusCard", () => {
  it("süren bloğu kalan süreyle gösterir ve tamamlatır", async () => {
    const actions = handlers();
    await render(<FocusCard current={block} nowMinutes={9 * 60 + 15} hasBlocks {...actions} />);

    expect(screen.getByText("45 dk kaldı", { exact: false })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Tamamladım" }));

    expect(actions.onComplete).toHaveBeenCalledWith(block);
  });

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

import { fireEvent, render, screen } from "@testing-library/react-native";
import { buildDayFeed, type DayActivity, type PlanBlock } from "@personalhub/shared";
import { DayFeed } from "@/features/today/DayFeed";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const at = (hour: number, minute = 0) => {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};

const blocks: PlanBlock[] = [
  {
    id: "math",
    start: "09:00",
    end: "10:00",
    title: "TYT Matematik",
    category: "Sınav",
    link: { module: "exams", refId: "s1", label: "TYT Matematik", examType: "tyt" },
    target: { unit: "questions", value: 40 },
  },
  { id: "talk", start: "16:00", end: "17:00", title: "Toplantı", category: "Genel" },
  { id: "read", title: "20 sayfa oku", category: "Kitaplar", link: { module: "library", refId: "b1", label: "Kitap" } },
];

const activities: DayActivity[] = [
  {
    id: "e1",
    module: "exams",
    title: "Türev",
    occurredAt: at(9, 10),
    durationMinutes: 50,
    amount: { unit: "questions", value: 40 },
  },
  { id: "s1", module: "sports", title: "Koşu", occurredAt: at(12), durationMinutes: 30, refId: "Koşu" },
];

const handlers = () => ({ onToggleDone: jest.fn(), onDelete: jest.fn(), onPress: jest.fn() });

describe("DayFeed", () => {
  it("planları, karşılayan kayıtları, plansız kayıtları ve şimdi çizgisini en son yapılan üstte gösterir", async () => {
    const feed = buildDayFeed(blocks, activities, 14 * 60);
    await render(<DayFeed feed={feed} nowMinutes={14 * 60} latestFirst handlers={handlers()} />);

    expect(screen.getByRole("checkbox", { name: "TYT Matematik kayıtla tamamlandı" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "TYT Matematik kayıtla tamamlandı" })).toBeDisabled();
    expect(screen.getByText("09:00–10:00 · 1 sa · 40/40 soru · Sınav")).toBeOnTheScreen();
    expect(screen.getByText("Türev")).toBeOnTheScreen();
    expect(screen.getByLabelText(/^\d{2}:\d{2} Koşu, /)).toBeOnTheScreen();
    expect(screen.getByLabelText("Şimdi, 14:00")).toBeOnTheScreen();
    expect(screen.getByRole("header", { name: "Gün içinde" })).toBeOnTheScreen();

    const order = screen
      .getAllByText(/^(TYT Matematik|Koşu|Şimdi 14:00|Toplantı|20 sayfa oku)$/)
      .map(node => [node.props.children].flat().join(""));
    expect(order).toEqual(["Toplantı", "Şimdi 14:00", "Koşu", "TYT Matematik", "20 sayfa oku"]);
  });

  it("bekleyen planı tamamlamak işleyiciyi çağırır; işleyici yoksa kutu salt okunurdur", async () => {
    const feed = buildDayFeed(blocks, [], 8 * 60);
    const actions = handlers();
    const { rerender } = await render(<DayFeed feed={feed} handlers={actions} />);

    await fireEvent.press(screen.getByRole("checkbox", { name: "Toplantı tamamlandı" }));
    expect(actions.onToggleDone).toHaveBeenCalledWith(expect.objectContaining({ id: "talk" }));

    await rerender(<DayFeed feed={feed} />);
    expect(screen.getByRole("checkbox", { name: "Toplantı tamamlandı" })).toBeDisabled();
    expect(screen.queryByLabelText(/^Şimdi/)).toBeNull();
  });
});

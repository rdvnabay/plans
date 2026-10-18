import { fireEvent, render, screen } from "@testing-library/react-native";
import type { PlanBlock } from "@personalhub/shared";
import { BlockRow } from "@/features/plan/BlockRow";

const block: PlanBlock = { id: "a", start: "09:00", end: "10:00", title: "Koşu", category: "Spor" };

describe("BlockRow silme", () => {
  it("çöp kutusu önce onay sorar; Vazgeç silmez", async () => {
    const onDelete = jest.fn();
    await render(<BlockRow block={block} onToggleDone={jest.fn()} onDelete={onDelete} />);

    await fireEvent.press(screen.getByRole("button", { name: "Koşu planını sil" }));
    expect(screen.getByText("“Koşu” silinsin mi?")).toBeOnTheScreen();
    expect(onDelete).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByRole("button", { name: "Vazgeç" }));
    expect(screen.queryByText("“Koşu” silinsin mi?")).toBeNull();
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("onaylanınca siler", async () => {
    const onDelete = jest.fn();
    await render(<BlockRow block={block} onToggleDone={jest.fn()} onDelete={onDelete} />);

    await fireEvent.press(screen.getByRole("button", { name: "Koşu planını sil" }));
    await fireEvent.press(screen.getByRole("button", { name: "Koşu planını sil" }));

    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it("onDelete verilmezse çöp kutusu gösterilmez", async () => {
    await render(<BlockRow block={block} onToggleDone={jest.fn()} />);
    expect(screen.queryByRole("button", { name: "Koşu planını sil" })).toBeNull();
  });
});

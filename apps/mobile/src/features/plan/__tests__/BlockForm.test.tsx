import { fireEvent, render, screen } from "@testing-library/react-native";
import type { PlanBlock } from "@personalhub/shared";
import { BlockForm } from "@/features/plan/BlockForm";

const existing: PlanBlock[] = [{ id: "a", start: "10:00", end: "11:00", title: "Matematik", category: "Genel" }];

function renderForm(onSubmit = jest.fn(), initialStart = 9 * 60) {
  return render(
    <BlockForm
      initialStart={initialStart}
      categories={["Genel", "Kitaplar"]}
      existingBlocks={existing}
      submitLabel="Plana ekle"
      onSubmit={onSubmit}
    />
  );
}

describe("BlockForm", () => {
  it("başlık olmadan kaydetmez ve nedenini söyler", async () => {
    const onSubmit = jest.fn();
    await renderForm(onSubmit);

    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Kısa bir başlık yaz.")).toBeOnTheScreen();
  });

  it("seçilen süre ve alanla bloğu oluşturur", async () => {
    const onSubmit = jest.fn();
    await renderForm(onSubmit);

    await fireEvent.changeText(screen.getByLabelText("Ne yapacaksın?"), "  Paragraf  ");
    await fireEvent.press(screen.getByRole("button", { name: "45 dk" }));
    await fireEvent.press(screen.getByRole("button", { name: "Kitaplar" }));
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));

    expect(onSubmit).toHaveBeenCalledWith({ title: "Paragraf", start: "09:00", end: "09:45", category: "Kitaplar" });
  });

  it("çakışan bloğu engeller, saat ilerletilince izin verir", async () => {
    const onSubmit = jest.fn();
    await renderForm(onSubmit, 10 * 60);

    await fireEvent.changeText(screen.getByLabelText("Ne yapacaksın?"), "Kitap");
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText(/Matematik.*ile çakışıyor/)).toBeOnTheScreen();

    for (let step = 0; step < 4; step += 1) {
      await fireEvent.press(screen.getByRole("button", { name: "Başlangıç 15 dakika ileri" }));
    }
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ start: "11:00", end: "11:30" }));
  });
});

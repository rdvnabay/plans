import { fireEvent, render, screen } from "@testing-library/react-native";
import { Button } from "@/components/ui/Button";
import { Chip, SegmentedControl } from "@/components/ui/Chip";
import { NumberStepper } from "@/components/ui/NumberStepper";

describe("Button", () => {
  it("dokunuşu iletir; yüklenirken iletmez ve meşgul durumunu bildirir", async () => {
    const onPress = jest.fn();
    const view = await render(<Button label="Kaydet" onPress={onPress} />);
    await fireEvent.press(screen.getByRole("button", { name: "Kaydet" }));
    expect(onPress).toHaveBeenCalledTimes(1);

    await view.rerender(<Button label="Kaydet" onPress={onPress} loading />);
    await fireEvent.press(screen.getByRole("button", { name: "Kaydet" }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Kaydet" })).toBeBusy();
  });
});

describe("Chip ve SegmentedControl", () => {
  it("seçili durumu erişilebilirlik ağacına yansıtır", async () => {
    await render(<Chip label="TYT" selected onPress={jest.fn()} />);
    expect(screen.getByRole("button", { name: "TYT" })).toBeSelected();
  });

  it("sekme seçimini bildirir", async () => {
    const onChange = jest.fn();
    await render(
      <SegmentedControl
        options={[
          { value: "log", label: "Kaydet" },
          { value: "stats", label: "İstatistik" },
        ]}
        value="log"
        onChange={onChange}
      />
    );
    await fireEvent.press(screen.getByRole("tab", { name: "İstatistik" }));
    expect(onChange).toHaveBeenCalledWith("stats");
  });
});

describe("NumberStepper", () => {
  it("adımla artırır, sınırda durur ve hazır değeri seçer", async () => {
    const onChange = jest.fn();
    const view = await render(
      <NumberStepper label="Süre" unit="dk" value={55} onChange={onChange} step={5} max={60} presets={[30]} />
    );

    await fireEvent.press(screen.getByRole("button", { name: "Süre artır" }));
    expect(onChange).toHaveBeenLastCalledWith(60);

    await view.rerender(
      <NumberStepper label="Süre" unit="dk" value={60} onChange={onChange} step={5} max={60} presets={[30]} />
    );
    expect(screen.getByRole("button", { name: "Süre artır" })).toBeDisabled();

    await fireEvent.press(screen.getByRole("button", { name: "30 dk" }));
    expect(onChange).toHaveBeenLastCalledWith(30);
  });
});

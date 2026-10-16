import { fireEvent, render, screen } from "@testing-library/react-native";
import { Action, Choice } from "@/components/ModulePrimitives";

describe("Action", () => {
  it("etiketi düğme rolüyle gösterir ve dokunuşu iletir", async () => {
    const onPress = jest.fn();
    await render(<Action label="Kaydet" onPress={onPress} />);

    await fireEvent.press(screen.getByRole("button", { name: "Kaydet" }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("devre dışıyken dokunuşu iletmez", async () => {
    const onPress = jest.fn();
    await render(<Action label="Kaydet" onPress={onPress} disabled />);

    await fireEvent.press(screen.getByRole("button", { name: "Kaydet" }));

    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("Choice", () => {
  it("seçili durumu erişilebilirlik ağacına yansıtır", async () => {
    await render(<Choice label="TYT" selected onPress={jest.fn()} />);

    expect(screen.getByRole("button", { name: "TYT" })).toBeSelected();
  });
});

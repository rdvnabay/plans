import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import type { PlanBlock } from "@personalhub/shared";
import { PlanForm } from "@/features/plan/PlanForm";
import { MobilePreferencesProvider } from "@/state/MobilePreferences";

jest.mock("@/api/client", () => ({
  MobileApiError: class MobileApiError extends Error {},
  mobileApi: {
    getLibrarySummary: jest.fn(async () => ({
      data: {
        totalBooks: 2,
        currentlyReading: 1,
        completedBooks: 0,
        totalPagesRead: 14,
        totalMinutesRead: 30,
        books: [
          { id: "b1", title: "Son İmparatorluk", author: "İlber Ortaylı", status: 2, currentPage: 14, totalPages: 300 },
          { id: "b2", title: "Bitmiş Kitap", author: "", status: 3, currentPage: 200, totalPages: 200 },
        ],
      },
    })),
  },
}));

const existing: PlanBlock[] = [{ id: "a", start: "10:00", end: "11:00", title: "Matematik", category: "Genel" }];

function Providers({ children }: PropsWithChildren) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <QueryClientProvider client={client}>
      <MobilePreferencesProvider>{children}</MobilePreferencesProvider>
    </QueryClientProvider>
  );
}

function renderForm(onSubmit = jest.fn(), defaultStart = 9 * 60) {
  return render(
    <PlanForm defaultStart={defaultStart} existingBlocks={existing} submitLabel="Plana ekle" onSubmit={onSubmit} />,
    { wrapper: Providers }
  );
}

describe("PlanForm", () => {
  it("genel planda başlık ister", async () => {
    const onSubmit = jest.fn();
    await renderForm(onSubmit);

    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Kısa bir başlık yaz.")).toBeOnTheScreen();
  });

  it("genel planı saat aralığıyla oluşturur", async () => {
    const onSubmit = jest.fn();
    await renderForm(onSubmit);

    await fireEvent.changeText(screen.getByLabelText("Plan başlığı"), "  Sunum hazırla  ");
    await fireEvent.press(screen.getByRole("button", { name: "Saat: 09:00–09:30" }));
    await fireEvent.press(screen.getByRole("button", { name: "Süre artır" }));
    expect(screen.getByRole("button", { name: "Saat: 09:00–09:35" })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));

    expect(onSubmit).toHaveBeenCalledWith(
      { title: "Sunum hazırla", category: "Genel", start: "09:00", end: "09:35" },
      [],
      undefined
    );
  });

  it("kitap seçilip sayfa hedefiyle gün içinde planı oluşturur", async () => {
    const onSubmit = jest.fn();
    await renderForm(onSubmit);

    await fireEvent.press(screen.getByRole("button", { name: "Kitap okuma" }));
    expect(await screen.findByRole("button", { name: "Son İmparatorluk" })).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Bitmiş Kitap" })).toBeNull();

    await fireEvent.press(screen.getByRole("button", { name: "Son İmparatorluk" }));
    expect(screen.getByText("14. sayfadasın · 286 sayfa kaldı")).toBeOnTheScreen();
    // Kitapta varsayılan: saatsiz + sayfa hedefi.
    expect(screen.getByRole("button", { name: "Saat: Gün içinde" })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Hedef: 20 sayfa" }));
    await fireEvent.press(screen.getByRole("button", { name: "30 sayfa" }));
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));

    expect(onSubmit).toHaveBeenCalledWith(
      {
        title: "Kitap: Son İmparatorluk",
        category: "Kitaplar",
        link: { module: "library", refId: "b1", label: "Son İmparatorluk" },
        target: { unit: "pages", value: 30 },
      },
      [],
      undefined
    );
  });

  it("hedef kaldırılıp saat eklenebilir", async () => {
    const onSubmit = jest.fn();
    await renderForm(onSubmit);

    await fireEvent.press(screen.getByRole("button", { name: "Kitap okuma" }));
    await fireEvent.press(await screen.findByRole("button", { name: "Son İmparatorluk" }));
    await fireEvent.press(screen.getByRole("button", { name: "Hedef: 20 sayfa" }));
    await fireEvent.press(screen.getByRole("button", { name: "Hedefi kaldır" }));
    await fireEvent.press(screen.getByRole("button", { name: "Saat: Gün içinde" }));
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));

    expect(onSubmit).toHaveBeenCalledWith(
      {
        title: "Kitap: Son İmparatorluk",
        category: "Kitaplar",
        start: "09:00",
        end: "09:30",
        link: { module: "library", refId: "b1", label: "Son İmparatorluk" },
      },
      [],
      undefined
    );
  });

  it("kitap seçilmeden kaydetmez", async () => {
    const onSubmit = jest.fn();
    await renderForm(onSubmit);

    await fireEvent.press(screen.getByRole("button", { name: "Kitap okuma" }));
    await screen.findByRole("button", { name: "Son İmparatorluk" });
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Okuyacağın kitabı seç.")).toBeOnTheScreen();
  });

  it("çakışan saatli planı engeller", async () => {
    const onSubmit = jest.fn();
    await renderForm(onSubmit, 10 * 60);

    await fireEvent.changeText(screen.getByLabelText("Plan başlığı"), "Kitap");
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText(/Matematik.*ile çakışıyor/)).toBeOnTheScreen();
  });

  it("seçilen hafta günleriyle tekrarlayan plan oluşturur", async () => {
    const onSubmit = jest.fn();
    await render(
      <PlanForm
        defaultStart={9 * 60}
        existingBlocks={existing}
        submitLabel="Plana ekle"
        repeatDateKey="2026-10-19"
        onSubmit={onSubmit}
      />,
      { wrapper: Providers }
    );

    await fireEvent.changeText(screen.getByLabelText("Plan başlığı"), "Sabah koşusu");
    await fireEvent.press(screen.getByRole("button", { name: "Tekrar: Tekrarlanmıyor" }));
    await fireEvent.press(screen.getByRole("checkbox", { name: "Pazartesi" }));
    await fireEvent.press(screen.getByRole("checkbox", { name: "Perşembe" }));
    expect(screen.getByRole("button", { name: "Tekrar: Pzt, Per · 25 Ekim'e kadar" })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));

    expect(onSubmit).toHaveBeenCalledWith(
      { title: "Sabah koşusu", category: "Genel", start: "09:00", end: "09:30" },
      [1, 4],
      "2026-10-25"
    );
  });

  // 2026-10-19 Pazartesi.
  async function renderRepeating(
    onSubmit = jest.fn(),
    props: { initialWeekdays?: (1 | 3 | 5)[]; initialEndDate?: string } = {}
  ) {
    await render(
      <PlanForm
        defaultStart={9 * 60}
        existingBlocks={existing}
        submitLabel="Plana ekle"
        repeatDateKey="2026-10-19"
        onSubmit={onSubmit}
        {...props}
      />,
      { wrapper: Providers }
    );
    await fireEvent.changeText(screen.getByLabelText("Plan başlığı"), "İngilizce pratiği");
  }

  async function pickMonWedFri() {
    await fireEvent.press(screen.getByRole("button", { name: "Tekrar: Tekrarlanmıyor" }));
    for (const day of ["Pazartesi", "Çarşamba", "Cuma"])
      await fireEvent.press(screen.getByRole("checkbox", { name: day }));
  }

  it("yeni tekrar varsayılan olarak ilk hazır bitişi alır", async () => {
    const onSubmit = jest.fn();
    await renderRepeating(onSubmit);
    await pickMonWedFri();

    expect(screen.getByRole("button", { name: "Bu hafta", selected: true })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Tekrar: Pzt, Çar, Cum · 25 Ekim'e kadar" })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));
    expect(onSubmit).toHaveBeenCalledWith(expect.anything(), [1, 3, 5], "2026-10-25");
  });

  it("süresiz tekrarı özette belirtir", async () => {
    const onSubmit = jest.fn();
    await renderRepeating(onSubmit);
    await pickMonWedFri();

    await fireEvent.press(screen.getByRole("button", { name: "Süresiz" }));

    expect(screen.getByRole("button", { name: "Tekrar: Pzt, Çar, Cum · süresiz" })).toBeOnTheScreen();
    expect(screen.getByText(/Sonraki tüm haftalarda da görünür/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));
    expect(onSubmit).toHaveBeenCalledWith(expect.anything(), [1, 3, 5], undefined);
  });

  it("süresiz kayıtlı tekrar düzenlenirken süresiz kalır", async () => {
    const onSubmit = jest.fn();
    await renderRepeating(onSubmit, { initialWeekdays: [1, 3, 5] });

    await fireEvent.press(screen.getByRole("button", { name: "Tekrar: Pzt, Çar, Cum · süresiz" }));
    expect(screen.getByRole("button", { name: "Süresiz", selected: true })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));
    expect(onSubmit).toHaveBeenCalledWith(expect.anything(), [1, 3, 5], undefined);
  });

  it("elle seçilen tarih o anki bitişten başlar", async () => {
    const onSubmit = jest.fn();
    await renderRepeating(onSubmit);
    await pickMonWedFri();

    await fireEvent.press(screen.getByRole("button", { name: "Tarih seç" }));
    await fireEvent.press(screen.getByRole("button", { name: "Son gün artır" }));

    expect(screen.getByRole("button", { name: "Tekrar: Pzt, Çar, Cum · 1 Kasım'a kadar" })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));
    expect(onSubmit).toHaveBeenCalledWith(expect.anything(), [1, 3, 5], "2026-11-01");
  });

  it("tekrar sayısını son güne çevirir", async () => {
    const onSubmit = jest.fn();
    await renderRepeating(onSubmit);
    await pickMonWedFri();

    await fireEvent.press(screen.getByRole("button", { name: "Sayıyla" }));
    await fireEvent.press(screen.getByRole("button", { name: "4 kez" }));

    expect(screen.getByRole("button", { name: "Tekrar: Pzt, Çar, Cum · 26 Ekim'e kadar" })).toBeOnTheScreen();
    expect(screen.getByText(/4 kez · son gün 26 Ekim/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Tekrar sayısı artır" }));
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));
    expect(onSubmit).toHaveBeenCalledWith(expect.anything(), [1, 3, 5], "2026-10-28");
  });

  it("hazır bitiş tarihiyle tekrar oluşturur", async () => {
    const onSubmit = jest.fn();
    await renderRepeating(onSubmit);
    await pickMonWedFri();

    await fireEvent.press(screen.getByRole("button", { name: "Bu ay" }));

    expect(screen.getByRole("button", { name: "Tekrar: Pzt, Çar, Cum · 31 Ekim'e kadar" })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));
    expect(onSubmit).toHaveBeenCalledWith(expect.anything(), [1, 3, 5], "2026-10-31");
  });

  it("bitişe kadar seçili gün kalmazsa kaydetmez", async () => {
    const onSubmit = jest.fn();
    await renderRepeating(onSubmit, { initialWeekdays: [1], initialEndDate: "2026-10-20" });

    await fireEvent.press(screen.getByRole("button", { name: "Tekrar: Her Pazartesi · 20 Ekim'e kadar" }));
    await fireEvent.press(screen.getByRole("checkbox", { name: "Çarşamba" }));
    await fireEvent.press(screen.getByRole("checkbox", { name: "Pazartesi" }));
    await fireEvent.press(screen.getByRole("button", { name: "Plana ekle" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText(/seçili günlerden hiçbiri yok/)).toBeOnTheScreen();
  });

  it("seçili gün tekrara dahil değilse bilgi verir", async () => {
    await render(
      <PlanForm
        defaultStart={9 * 60}
        existingBlocks={existing}
        submitLabel="Plana ekle"
        repeatDateKey="2026-10-19"
        onSubmit={jest.fn()}
      />,
      { wrapper: Providers }
    );

    await fireEvent.press(screen.getByRole("button", { name: "Tekrar: Tekrarlanmıyor" }));
    await fireEvent.press(screen.getByRole("button", { name: "Hafta sonu" }));

    expect(screen.getByText(/Seçili gün tekrara dahil değil/)).toBeOnTheScreen();
  });
});

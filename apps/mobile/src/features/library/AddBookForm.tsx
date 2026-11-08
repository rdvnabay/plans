import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { Button } from "@/components/ui/Button";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { TextField } from "@/components/ui/TextField";
import { useCreateBook } from "@/features/library/api";
import { mobileTheme, themedStyles } from "@/theme";

export const UNKNOWN_AUTHOR = "Yazar belirtilmemiş";

const PAGE_PRESETS = [150, 250, 350, 500];

/**
 * Minimalist ve modern kitap ekleme formu:
 * Ferah tek sütun, hızlı sayfa çipleri ve doğrudan aksiyon.
 */
export function AddBookForm({ onSaved }: { onSaved: (book: BookDetailDto) => void }) {
  const create = useCreateBook();
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [pages, setPages] = useState("250");
  const [message, setMessage] = useState<Status>(null);

  const save = () => {
    setMessage(null);
    if (!title.trim()) {
      setMessage({ tone: "error", text: "Lütfen kitabın adını girin." });
      return;
    }
    const pageNum = Number.parseInt(pages, 10);
    if (Number.isNaN(pageNum) || pageNum <= 0) {
      setMessage({ tone: "error", text: "Geçerli bir sayfa sayısı girin." });
      return;
    }

    create.mutate(
      {
        title: title.trim(),
        author: author.trim() || UNKNOWN_AUTHOR,
        totalPages: pageNum,
      },
      {
        onSuccess: onSaved,
        onError: error => setMessage({ tone: "error", text: getMutationError(error, "Kitap eklenemedi.") }),
      }
    );
  };

  return (
    <View style={styles.form}>
      {/* Kitap Adı & Yazar */}
      <View style={styles.fieldsGroup}>
        <TextField
          label="Kitabın Adı"
          value={title}
          onChangeText={setTitle}
          placeholder="ör. Kürk Mantolu Madonna"
          maxLength={200}
          autoFocus
        />
        <TextField
          label="Yazar (İsteğe bağlı)"
          value={author}
          onChangeText={setAuthor}
          placeholder="ör. Sabahattin Ali"
          maxLength={150}
        />
      </View>

      {/* Sayfa Sayısı Girişi ve Hazır Çipler */}
      <View style={styles.pageSection}>
        <TextField
          label="Toplam Sayfa Sayısı"
          value={pages}
          onChangeText={text => setPages(text.replace(/[^0-9]/g, ""))}
          keyboardType="number-pad"
          placeholder="250"
          maxLength={5}
        />

        <View style={styles.presetChipsRow}>
          {PAGE_PRESETS.map(preset => {
            const isSelected = pages === String(preset);
            return (
              <Pressable
                key={preset}
                accessibilityRole="button"
                accessibilityLabel={`${preset} sayfa`}
                onPress={() => setPages(String(preset))}
                style={({ pressed }) => [
                  styles.presetChip,
                  isSelected && styles.presetChipSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.presetText, isSelected && styles.presetTextSelected]}>{preset} sf</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {message ? <StatusMessage status={message} /> : null}

      <Button label="Kitaplığıma Ekle" variant="primary" loading={create.isPending} onPress={save} />
    </View>
  );
}

const styles = themedStyles(() => ({
  form: {
    gap: 20,
    paddingTop: 4,
  },
  fieldsGroup: {
    gap: 14,
  },
  pageSection: {
    gap: 10,
  },
  presetChipsRow: {
    flexDirection: "row",
    gap: 8,
  },
  presetChip: {
    flex: 1,
    minHeight: 36,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  presetChipSelected: {
    backgroundColor: mobileTheme.colors.primarySoft,
    borderColor: mobileTheme.colors.primary,
  },
  presetText: {
    ...mobileTheme.type.caption,
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.textSecondary,
    fontVariant: ["tabular-nums"],
  },
  presetTextSelected: {
    color: mobileTheme.colors.primaryDeep,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.75,
  },
}));

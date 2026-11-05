import { useState } from "react";
import { View } from "react-native";
import { themedStyles } from "@/theme";
import type { BookDetailDto } from "@personalhub/api-client";
import { Button } from "@/components/ui/Button";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { TextField } from "@/components/ui/TextField";
import { useCreateBook } from "@/features/library/api";
import { BookCover } from "@/features/library/BookCover";

/** API yazar adını zorunlu tutar; boş bırakılırsa bu metin gönderilir. */
export const UNKNOWN_AUTHOR = "Yazar belirtilmemiş";

/** Üç alanla kitap ekleme: ad, yazar (isteğe bağlı), sayfa sayısı. Kapak önizlemesi anında oluşur. */
export function AddBookForm({ onSaved }: { onSaved: (book: BookDetailDto) => void }) {
  const create = useCreateBook();
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [pages, setPages] = useState(250);
  const [message, setMessage] = useState<Status>(null);

  const save = () => {
    setMessage(null);
    if (!title.trim()) {
      setMessage({ tone: "error", text: "Kitabın adını yaz." });
      return;
    }
    create.mutate(
      {
        title: title.trim(),
        author: author.trim() || UNKNOWN_AUTHOR,
        totalPages: pages,
      },
      {
        onSuccess: onSaved,
        onError: error => setMessage({ tone: "error", text: getMutationError(error, "Kitap eklenemedi.") }),
      }
    );
  };

  return (
    <View style={styles.form}>
      <View style={styles.top}>
        <BookCover title={title.trim() || "Kitap adı"} author={author.trim()} size="md" />
        <View style={styles.fields}>
          <TextField
            label="Kitabın adı"
            value={title}
            onChangeText={setTitle}
            placeholder="ör. Kürk Mantolu Madonna"
            maxLength={200}
            autoFocus
          />
          <TextField
            label="Yazar (isteğe bağlı)"
            value={author}
            onChangeText={setAuthor}
            placeholder="ör. Sabahattin Ali"
            maxLength={150}
          />
        </View>
      </View>
      <NumberStepper
        label="Sayfa sayısı"
        unit="sayfa"
        value={pages}
        onChange={setPages}
        step={10}
        min={1}
        max={5000}
        presets={[150, 250, 400]}
      />
      <StatusMessage status={message} />
      <Button label="Rafa ekle" loading={create.isPending} onPress={save} />
    </View>
  );
}

const styles = themedStyles(() => ({
  form: { gap: 16 },
  top: { flexDirection: "row", alignItems: "flex-start", gap: 14 },
  fields: { flex: 1, gap: 10 },
}));

import { useState } from "react";
import { View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { Button } from "@/components/ui/Button";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { TextField } from "@/components/ui/TextField";
import { UNKNOWN_AUTHOR } from "@/features/library/AddBookForm";
import { useUpdateBook } from "@/features/library/api";
import { BookCover } from "@/features/library/BookCover";
import { themedStyles } from "@/theme";

type EditBookFormProps = {
  book: BookDetailDto;
  onSaved: (book: BookDetailDto) => void;
  onCancel?: () => void;
};

export function EditBookForm({ book, onSaved, onCancel }: EditBookFormProps) {
  const update = useUpdateBook();
  const [title, setTitle] = useState(book.title);
  const [author, setAuthor] = useState(book.author === UNKNOWN_AUTHOR ? "" : book.author);
  const [totalPages, setTotalPages] = useState(book.totalPages);
  const [message, setMessage] = useState<Status>(null);

  const save = () => {
    setMessage(null);
    if (!title.trim()) {
      setMessage({ tone: "error", text: "Kitabın adını yaz." });
      return;
    }
    if (totalPages < book.currentPage) {
      setMessage({ tone: "error", text: `Toplam sayfa, bulunduğun sayfadan (${book.currentPage}) az olamaz.` });
      return;
    }
    update.mutate(
      {
        bookId: book.id,
        payload: {
          title: title.trim(),
          author: author.trim() || UNKNOWN_AUTHOR,
          totalPages,
          currentPage: book.currentPage,
          status: book.status,
        },
      },
      {
        onSuccess: result => onSaved(result.data),
        onError: error =>
          setMessage({ tone: "error", text: getMutationError(error, "Kitap bilgileri kaydedilemedi.") }),
      }
    );
  };

  return (
    <View style={styles.form}>
      <View style={styles.top}>
        <BookCover title={title.trim() || "Kitap adı"} author={author.trim()} size="md" />
        <View style={styles.fields}>
          <TextField label="Kitabın adı" value={title} onChangeText={setTitle} maxLength={250} autoFocus />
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
        value={totalPages}
        onChange={setTotalPages}
        step={10}
        min={Math.max(1, book.currentPage)}
        max={100000}
        presets={[150, 250, 400].filter(pages => pages >= Math.max(1, book.currentPage))}
      />
      <StatusMessage status={message} />
      <Button label="Değişiklikleri kaydet" loading={update.isPending} onPress={save} />
      {onCancel ? <Button label="Vazgeç" variant="secondary" disabled={update.isPending} onPress={onCancel} /> : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  form: { gap: 16 },
  top: { flexDirection: "row", alignItems: "flex-start", gap: 14 },
  fields: { flex: 1, gap: 10 },
}));

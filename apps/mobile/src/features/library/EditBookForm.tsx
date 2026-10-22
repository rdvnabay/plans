import { useState } from "react";
import { View } from "react-native";
import type { BookDetailDto } from "@personalhub/api-client";
import { Button } from "@/components/ui/Button";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage, type Status } from "@/components/ui/StatusMessage";
import { TextField } from "@/components/ui/TextField";
import { useUpdateBook } from "@/features/library/api";
import { themedStyles } from "@/theme";

type EditBookFormProps = {
  book: BookDetailDto;
  onSaved: (book: BookDetailDto) => void;
};

export function EditBookForm({ book, onSaved }: EditBookFormProps) {
  const update = useUpdateBook();
  const [title, setTitle] = useState(book.title);
  const [author, setAuthor] = useState(book.author);
  const [isbn, setIsbn] = useState(book.isbn ?? "");
  const [category, setCategory] = useState(book.category ?? "");
  const [totalPages, setTotalPages] = useState(book.totalPages);
  const [message, setMessage] = useState<Status>(null);

  const save = () => {
    setMessage(null);
    if (!title.trim()) {
      setMessage({ tone: "error", text: "Kitabın adını yaz." });
      return;
    }
    if (!author.trim()) {
      setMessage({ tone: "error", text: "Yazar adını yaz." });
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
          author: author.trim(),
          ...(isbn.trim() ? { isbn: isbn.trim() } : {}),
          ...(category.trim() ? { category: category.trim() } : {}),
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
      <TextField label="Kitabın adı" value={title} onChangeText={setTitle} maxLength={250} autoFocus />
      <TextField label="Yazar" value={author} onChangeText={setAuthor} maxLength={150} />
      <TextField label="ISBN (isteğe bağlı)" value={isbn} onChangeText={setIsbn} maxLength={20} />
      <TextField label="Kategori (isteğe bağlı)" value={category} onChangeText={setCategory} maxLength={500} />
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
    </View>
  );
}

const styles = themedStyles(() => ({ form: { gap: 16 } }));

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQuery } from "@tanstack/react-query";
import { isExamKind, type ExamKind, type MockScope } from "@personalhub/shared";

/** Bir ders/konu satırı; `questions` kullanıcı yayın farkı için soru sayısını değiştirdiyse dolu. */
export type MockRowDraft = { correct: number; incorrect: number; questions?: number };

export type MockDraft = {
  version: 1;
  examType: ExamKind;
  step: 1 | 2;
  scope: MockScope;
  included: string[];
  subjectId: string;
  topicId: string | null;
  dateKey: string;
  source: string;
  minutes: number;
  rows: Record<string, MockRowDraft>;
};

const storagePrefix = "personalhub.mobile.exam-mock-draft.v1.";
const storageKey = (examType: ExamKind) => `${storagePrefix}${examType}`;
export const mockDraftKey = (examType: ExamKind) => ["exam-mock-draft", examType] as const;

export function parseMockDraft(raw: string | null, examType: ExamKind): MockDraft | null {
  if (!raw) return null;
  try {
    const draft = JSON.parse(raw) as Partial<MockDraft>;
    if (draft.version !== 1 || !isExamKind(draft.examType) || draft.examType !== examType) return null;
    if (!["fullExam", "subject", "topic"].includes(draft.scope ?? "") || (draft.step !== 1 && draft.step !== 2))
      return null;
    if (
      typeof draft.dateKey !== "string" ||
      !draft.rows ||
      typeof draft.rows !== "object" ||
      !Array.isArray(draft.included)
    )
      return null;
    return draft as MockDraft;
  } catch {
    return null;
  }
}

/** Yarım kalan deneme taslağı (sınav türü başına bir tane). */
export function useMockDraft(examType: ExamKind) {
  return useQuery({
    queryKey: mockDraftKey(examType),
    queryFn: async () => parseMockDraft(await AsyncStorage.getItem(storageKey(examType)), examType),
    staleTime: Infinity,
    gcTime: 0,
  });
}

/** Taslak yazımı isteğe bağlı kolaylıktır; başarısızlık kullanıcıyı engellemez. */
export async function saveMockDraft(draft: MockDraft): Promise<void> {
  try {
    await AsyncStorage.setItem(storageKey(draft.examType), JSON.stringify(draft));
  } catch {
    // Depolama doluysa ya da erişilemiyorsa taslak sessizce atlanır.
  }
}

export async function clearMockDraft(examType: ExamKind): Promise<void> {
  try {
    await AsyncStorage.removeItem(storageKey(examType));
  } catch {
    // Silinemeyen taslak bir sonraki açılışta "Yeni başla" ile temizlenebilir.
  }
}

/** Çıkışta: her sınav türünün yarım taslağı silinir; sonraki hesap görmesin (MSEC-05). */
export async function clearAllMockDrafts(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    await AsyncStorage.multiRemove(keys.filter(key => key.startsWith(storagePrefix)));
  } catch {
    // Silinemezse açılışta oturum yoksa yeniden silinir (AuthSession).
  }
}

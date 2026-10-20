import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import {
  persistQueryClientRestore,
  persistQueryClientSubscribe,
  removeOldestQuery,
} from "@tanstack/query-persist-client-core";
import { QueryClient, type Query } from "@tanstack/react-query";
import Constants from "expo-constants";
import { isTransientError } from "./errors";

/**
 * Cihazda saklanan sorguların kök anahtarları; listede olmayan sorgu yalnız bellekte kalır (en az veri).
 * Hesap bilgisi (e-posta), bildirim izni ve zaten AsyncStorage'dan okunan yerel tercihler bilerek dışarıda.
 */
const PERSISTED_QUERY_ROOTS = ["dashboard", "activity", "exams", "library", "sports", "language", "islam", "budget"];
/** Çevrimdışı açılışta gösterilecek verinin en uzun ömrü; kalıcı sorgular bellekte de bu kadar tutulur. */
const CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
/**
 * Kalıcı bir sorgunun verisinin biçimi (API DTO'su veya `queryFn` dönüşümü) değişince artırılır; eski kopya geri
 * yüklenmez. Uygulama sürümü de buster'dadır, ama OTA güncellemesi onu değiştirmez; bu yüzden artırmak şarttır.
 */
const CACHE_SCHEMA_VERSION = 1;

const persister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: "personalhub.mobile.query-cache",
  // Depolama doluysa en eski sorgu atılıp yeniden yazılır.
  retry: removeOldestQuery,
});
const buster = `${CACHE_SCHEMA_VERSION}:${Constants.expoConfig?.version ?? ""}`;
/**
 * Çıkışta kapanır: `queryClient.clear()` her sorguyu tek tek siler ve her silmede kalıcılık aboneliği o anki önbelleği
 * yazmaya çalışır. Kapalı değilse önceki kullanıcının verisi, cihaz kopyası silindikten sonra diske geri yazılabilirdi.
 */
let persistenceEnabled = true;

function shouldPersistQuery(query: Query): boolean {
  const [root] = query.queryKey;
  // Durum değil veri belirleyicidir: tazelemesi hataya düşen sorgu son verisini korur ve cihazdaki kopyası silinmez.
  return (
    persistenceEnabled &&
    query.state.data !== undefined &&
    typeof root === "string" &&
    PERSISTED_QUERY_ROOTS.includes(root)
  );
}

export function createQueryClient(): QueryClient {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        // Yalnız geçici hatalar bir kez daha denenir; zaman aşımı ve 4xx hemen gösterilir (QueryState "Yeniden dene").
        retry: (failureCount, error) => failureCount < 1 && isTransientError(error),
        // Sorgu bağlantı yokken de bir kez çalışır: yerel (AsyncStorage) sorgular sonuç verir; ağ sorgusunun yeniden
        // denemesi bağlantı gelene kadar bekler ve bu sırada cihazdaki son veri gösterilir.
        networkMode: "offlineFirst",
      },
      // Kayıtlar askıya alınmaz: bağlantı yoksa hemen hata verir. Çevrimdışı kuyruk yalnız plan değişikliklerindedir.
      mutations: { networkMode: "always" },
    },
  });
  for (const root of PERSISTED_QUERY_ROOTS) queryClient.setQueryDefaults([root], { gcTime: CACHE_MAX_AGE_MS });
  return queryClient;
}

/**
 * Açılışta bir kez çağrılır. Kayıtlı oturum varsa cihazdaki kopya geri yüklenir; yoksa (ör. çıkıştaki silme yarıda
 * kaldıysa) gösterilmeden silinir. Ardından kalıcı sorgulardaki değişiklikler cihaza yazılır; dönen fonksiyon yazmayı durdurur.
 */
export async function startQueryPersistence(queryClient: QueryClient, signedIn: boolean): Promise<() => void> {
  try {
    if (signedIn) await persistQueryClientRestore({ queryClient, persister, maxAge: CACHE_MAX_AGE_MS, buster });
    else await persister.removeClient();
  } catch {
    // Okunamayan veya silinemeyen kopya açılışı engellemez; uygulama sunucudan yükler, sonraki yazım üzerine yazar.
  }
  return persistQueryClientSubscribe({
    queryClient,
    persister,
    buster,
    dehydrateOptions: { shouldDehydrateQuery: shouldPersistQuery },
  });
}

/** Çıkışta sorgu önbelleğini bellekten ve cihazdan siler (MSEC-05); sonraki hesap önceki kullanıcının verisini görmez. */
export async function clearQueryCache(queryClient: QueryClient): Promise<void> {
  persistenceEnabled = false;
  queryClient.clear();
  try {
    await persister.removeClient();
  } catch {
    // Silinemezse sonraki açılışta kayıtlı oturum olmadığı için `startQueryPersistence` siler.
  } finally {
    persistenceEnabled = true;
  }
}

// Jest ortamı için native modül taklitleri. Yeni native modül eklendiğinde taklidi buraya ekleyin.
jest.mock("@react-native-async-storage/async-storage", () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock fabrikası senkron require ister
  require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

// SecureStore: bellek içi anahtar-değer deposu. Testler `__secureStore` ile içeriği okuyup temizleyebilir.
jest.mock("expo-secure-store", () => {
  const store = new Map<string, string>();
  return {
    __secureStore: store,
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 6,
    getItemAsync: jest.fn(async (key: string) => store.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
      store.delete(key);
    }),
  };
});

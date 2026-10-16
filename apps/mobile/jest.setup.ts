// Jest ortamı için native modül taklitleri. Yeni native modül eklendiğinde taklidi buraya ekleyin.
jest.mock("@react-native-async-storage/async-storage", () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock fabrikası senkron require ister
  require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

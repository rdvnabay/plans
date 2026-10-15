import { z } from "zod";

const environmentSchema = z.object({
  VITE_API_URL: z.string().url().optional(),
});

const environmentResult = environmentSchema.safeParse(import.meta.env);

if (!environmentResult.success) {
  throw new Error("Uygulama ortam ayarları geçersiz.");
}

export const appEnvironment = {
  apiBaseUrl: environmentResult.data.VITE_API_URL ?? "http://localhost:5000",
};

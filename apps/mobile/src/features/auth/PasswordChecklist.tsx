import { PasswordStrengthIndicator } from "./PasswordStrengthIndicator";

/**
 * Geriye dönük uyumluluk için PasswordStrengthIndicator bileşenini dışa aktarır.
 */
export function PasswordChecklist({ password }: { password: string }) {
  return <PasswordStrengthIndicator password={password} />;
}

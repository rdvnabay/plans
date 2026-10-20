import { useEffect, useRef } from "react";
import { Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

/** Test önizlemelerindeki zamanlayıcılar için: `active` iken `onTick` her `ms`'de bir çağrılır. */
export function useInterval(onTick: () => void, active: boolean, ms = 1000) {
  const saved = useRef(onTick);
  useEffect(() => {
    saved.current = onTick;
  });
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => saved.current(), ms);
    return () => clearInterval(id);
  }, [active, ms]);
}

/** Saniyeyi "mm:ss" (bir saati aşarsa "s:mm:ss") olarak yazar. */
export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function formatMoney(value: number): string {
  return `${Math.round(value).toLocaleString("tr-TR")} ₺`;
}

type BarRowProps = { label: string; value: string; ratio: number; color?: string };

/** Etiket · yatay çubuk · değer; dağılım listelerinde alt alta kullanılır. */
export function BarRow({ label, value, ratio, color }: BarRowProps) {
  const percent = Math.round(Math.min(Math.max(ratio, 0), 1) * 100);
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text numberOfLines={1} style={styles.label}>
        {label}
      </Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percent}%`, backgroundColor: color ?? mobileTheme.colors.primary }]} />
      </View>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

/** Önizleme içindeki küçük bölüm başlığı. */
export function PreviewLabel({ children }: { children: string }) {
  return <Text style={styles.previewLabel}>{children}</Text>;
}

const styles = themedStyles(() => ({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  label: { ...mobileTheme.type.label, width: 92, color: mobileTheme.colors.text },
  track: {
    flex: 1,
    height: 10,
    overflow: "hidden",
    borderRadius: 5,
    backgroundColor: mobileTheme.colors.surfaceRaised,
  },
  fill: { height: "100%", borderRadius: 5 },
  value: { ...mobileTheme.type.caption, minWidth: 48, textAlign: "right", color: mobileTheme.colors.textSecondary },
  previewLabel: { ...mobileTheme.type.caption, letterSpacing: 0.8, color: mobileTheme.colors.textMuted },
}));

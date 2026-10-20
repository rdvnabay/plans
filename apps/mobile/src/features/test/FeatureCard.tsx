import type { PropsWithChildren } from "react";
import { Text, View } from "react-native";
import { mobileTheme, themedStyles } from "@/theme";

export type FeatureKind = "must" | "plus";

type FeatureCardProps = PropsWithChildren<{
  /** Geri bildirimde anılacak kısa kod (ör. "K2"). */
  code: string;
  title: string;
  /** `must` bu tür uygulamalarda olmazsa olmaz, `plus` deneyimi öne çıkaran fark. */
  kind: FeatureKind;
  /** Neden önemli; tek cümle. */
  why: string;
}>;

const kindLabel: Record<FeatureKind, string> = { must: "Olmazsa olmaz", plus: "Fark yaratır" };

/** Test sayfalarında tek bir özellik önerisi: kod, başlık, gerekçe ve altında çalışan önizleme. */
export function FeatureCard({ code, title, kind, why, children }: FeatureCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.code}>
          <Text style={styles.codeText}>{code}</Text>
        </View>
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={styles.metaRow}>
        <View style={[styles.kind, kind === "must" ? styles.kindMust : styles.kindPlus]}>
          <Text style={styles.kindText}>{kindLabel[kind]}</Text>
        </View>
      </View>
      <Text style={styles.why}>{why}</Text>
      <View style={styles.preview}>{children}</View>
    </View>
  );
}

const styles = themedStyles(() => ({
  card: {
    gap: 10,
    padding: 16,
    borderRadius: mobileTheme.radius.lg,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  header: { flexDirection: "row", alignItems: "center", gap: 10 },
  code: {
    minWidth: 36,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: "center",
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.primaryDeep,
  },
  codeText: { ...mobileTheme.type.label, color: mobileTheme.colors.onPrimary },
  title: { ...mobileTheme.type.heading, flex: 1, color: mobileTheme.colors.text },
  metaRow: { flexDirection: "row" },
  kind: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: mobileTheme.radius.full },
  kindMust: { backgroundColor: mobileTheme.colors.primarySoft },
  kindPlus: { backgroundColor: mobileTheme.colors.accentSoft },
  kindText: { ...mobileTheme.type.caption, color: mobileTheme.colors.primaryDeep },
  why: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  preview: { gap: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: mobileTheme.colors.border },
}));

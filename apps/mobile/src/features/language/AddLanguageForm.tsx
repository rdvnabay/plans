import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import type { LanguageProfileDto } from "@personalhub/api-client";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { useCreateLanguageProfile } from "@/features/language/api";
import { LANGUAGE_CATALOG, LEVELS } from "@/features/language/languages";
import { mobileTheme, themedStyles } from "@/theme";

type AddLanguageFormProps = {
  /** Zaten eklenmiş diller (listede "Eklendi" olarak görünür, seçilemez). */
  existing: readonly LanguageProfileDto[];
  onAdded: (languageCode: string, languageName: string) => void;
};

/** Dil ekleme: dil seçimi (bayraklı ızgara) ve seviye (A1–C2, açıklamalı). */
export function AddLanguageForm({ existing, onAdded }: AddLanguageFormProps) {
  const create = useCreateLanguageProfile();
  const added = new Set(existing.map(item => item.languageCode.toLowerCase()));
  const [code, setCode] = useState<string | null>(LANGUAGE_CATALOG.find(item => !added.has(item.code))?.code ?? null);
  const [level, setLevel] = useState("A1");
  const language = LANGUAGE_CATALOG.find(item => item.code === code);
  const levelDetail = LEVELS.find(item => item.value === level)?.detail;

  return (
    <View style={styles.form}>
      <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel="Dil">
        {LANGUAGE_CATALOG.map(item => {
          const isAdded = added.has(item.code);
          const selected = item.code === code;
          return (
            <Pressable
              key={item.code}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected, disabled: isAdded }}
              accessibilityLabel={`${item.name}${isAdded ? ", eklendi" : ""}`}
              disabled={isAdded}
              onPress={() => setCode(item.code)}
              style={({ pressed }) => [
                styles.option,
                selected && styles.optionSelected,
                isAdded && styles.optionAdded,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.flag}>{item.flag}</Text>
              <Text numberOfLines={1} style={[styles.name, selected && styles.nameSelected]}>
                {item.name}
              </Text>
              {isAdded ? <Ionicons name="checkmark" size={14} color={mobileTheme.colors.textMuted} /> : null}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Seviyen</Text>
        <View style={styles.levels}>
          {LEVELS.map(item => (
            <Chip
              key={item.value}
              label={item.label}
              selected={item.value === level}
              onPress={() => setLevel(item.value)}
            />
          ))}
        </View>
        {levelDetail ? <Text style={styles.detail}>{levelDetail}</Text> : null}
      </View>

      {create.isError ? (
        <StatusMessage status={{ tone: "error", text: getMutationError(create.error, "Dil eklenemedi.") }} />
      ) : null}
      <Button
        label={language ? `${language.flag} ${language.name} ekle` : "Tüm diller eklendi"}
        disabled={!language}
        loading={create.isPending}
        onPress={() => {
          if (!language) return;
          create.mutate(
            { languageCode: language.code, languageName: language.name, currentLevel: level, flag: language.flag },
            { onSuccess: () => onAdded(language.code, language.name) }
          );
        }}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  form: { gap: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  option: {
    flexBasis: "47%",
    flexGrow: 1,
    minHeight: mobileTheme.touchTarget.min + 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1.5,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  optionSelected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  optionAdded: { opacity: 0.55 },
  pressed: { opacity: 0.8 },
  flag: { ...mobileTheme.type.titleSm },
  name: { flex: 1, ...mobileTheme.type.label, color: mobileTheme.colors.text },
  nameSelected: { color: mobileTheme.colors.primaryDeep },
  field: { gap: 8 },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  levels: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  detail: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
}));

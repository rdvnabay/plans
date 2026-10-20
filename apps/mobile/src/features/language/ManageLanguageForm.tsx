import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { LanguageProfileDto } from "@personalhub/api-client";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { getMutationError } from "@/components/ui/QueryState";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { useDeleteLanguage, useUpdateLanguageLevel } from "@/features/language/api";
import { LEVELS } from "@/features/language/languages";
import { mobileTheme, themedStyles } from "@/theme";

type ManageLanguageFormProps = {
  profile: LanguageProfileDto;
  onUpdated: (message: string) => void;
  onRemoved: (message: string) => void;
};

/** Dil ayarları: seviyeyi güncelle ya da dili listeden çıkar (çıkarmak iki adımlı onaylıdır). */
export function ManageLanguageForm({ profile, onUpdated, onRemoved }: ManageLanguageFormProps) {
  const update = useUpdateLanguageLevel();
  const remove = useDeleteLanguage();
  const current = (profile.currentLevel || "A1").toUpperCase();
  const [level, setLevel] = useState(LEVELS.some(item => item.value === current) ? current : "A1");
  const [confirming, setConfirming] = useState(false);
  const error = update.error ?? remove.error;

  return (
    <View style={styles.form}>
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
        <Text style={styles.detail}>{LEVELS.find(item => item.value === level)?.detail}</Text>
      </View>
      <Button
        label="Seviyeyi kaydet"
        disabled={level === current}
        loading={update.isPending}
        onPress={() =>
          update.mutate(
            { languageCode: profile.languageCode, level },
            { onSuccess: () => onUpdated(`${profile.languageName} seviyen ${level} olarak güncellendi.`) }
          )
        }
      />

      <View style={styles.divider} />
      {confirming ? (
        <View style={styles.field}>
          <Text style={styles.warning}>
            {profile.languageName} listenden çıkarılsın mı? Pratik geçmişin silinmez; dili yeniden eklersen geri
            görünür.
          </Text>
          <Button
            label={`${profile.languageName} dilini çıkar`}
            variant="danger"
            loading={remove.isPending}
            onPress={() =>
              remove.mutate(profile.languageCode, {
                onSuccess: () => onRemoved(`${profile.languageName} listeden çıkarıldı.`),
              })
            }
          />
          <Button label="Vazgeç" variant="secondary" onPress={() => setConfirming(false)} />
        </View>
      ) : (
        <Button label="Dili listeden çıkar" variant="danger" onPress={() => setConfirming(true)} />
      )}
      {error ? (
        <StatusMessage status={{ tone: "error", text: getMutationError(error, "İşlem tamamlanamadı.") }} />
      ) : null}
    </View>
  );
}

const styles = themedStyles(() => ({
  form: { gap: 14 },
  field: { gap: 8 },
  label: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  levels: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  detail: { ...mobileTheme.type.label, color: mobileTheme.colors.textSecondary },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: mobileTheme.colors.border },
  warning: { ...mobileTheme.type.body, color: mobileTheme.colors.text },
}));

import { Pressable, Text, View } from "react-native";
import type { ModuleKey } from "@/features/modules";
import { moduleCatalog } from "@/features/modules";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { TextField } from "@/components/ui/TextField";
import { mobileTheme, themedStyles } from "@/theme";

export function FocusStep({ moduleKey, onSelect }: { moduleKey: ModuleKey; onSelect: (key: ModuleKey) => void }) {
  return (
    <View style={styles.content}>
      <Text style={styles.body}>Önceliğini seç. Bu seçim önerilerini kişiselleştirir; diğer alanların açık kalır.</Text>
      <View style={styles.moduleList}>
        {moduleCatalog.map(entry => {
          const selected = entry.key === moduleKey;
          return (
            <Pressable
              key={entry.key}
              accessibilityRole="radio"
              accessibilityLabel={`${entry.title}. ${entry.description}`}
              accessibilityState={{ selected }}
              onPress={() => onSelect(entry.key)}
              style={[styles.moduleChoice, selected && styles.moduleChoiceSelected]}
            >
              <Text style={[styles.moduleTitle, selected && styles.selectedText]}>{entry.title}</Text>
              <Text style={styles.moduleDescription}>{entry.description}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function GoalStep({
  moduleTitle,
  title,
  targetMinutes,
  onTitleChange,
  onTargetChange,
}: {
  moduleTitle: string;
  title: string;
  targetMinutes: number;
  onTitleChange: (value: string) => void;
  onTargetChange: (value: number) => void;
}) {
  return (
    <View style={styles.content}>
      <Text style={styles.body}>
        {moduleTitle} için haftalık, 60 dakikalık bir hedefle başlayabilirsin. Hedef isteğe bağlıdır.
      </Text>
      <TextField label="Hedef adı" value={title} onChangeText={onTitleChange} maxLength={200} returnKeyType="done" />
      <NumberStepper
        label="Haftalık süre"
        value={targetMinutes}
        onChange={onTargetChange}
        unit="dk"
        step={15}
        min={1}
        max={100000}
        presets={[30, 60, 120]}
      />
    </View>
  );
}

const styles = themedStyles(() => ({
  content: { gap: 20 },
  body: { ...mobileTheme.type.body, color: mobileTheme.colors.textSecondary },
  moduleList: { gap: 10 },
  moduleChoice: {
    minHeight: 64,
    justifyContent: "center",
    gap: 3,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: mobileTheme.radius.md,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
  },
  moduleChoiceSelected: { borderColor: mobileTheme.colors.primary, backgroundColor: mobileTheme.colors.primarySoft },
  moduleTitle: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  moduleDescription: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary },
  selectedText: { color: mobileTheme.colors.primaryDeep },
}));

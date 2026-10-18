import { View } from "react-native";
import { Button } from "@/components/ui/Button";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { usePlanSyncFailureCount } from "@/features/plan/planStore";
import { dismissPlanSyncFailures } from "@/features/plan/planSync";
import { themedStyles } from "@/theme";

/** Sunucunun reddettiği plan değişiklikleri varsa nazikçe bildirir; yoksa hiçbir şey çizmez. */
export function SyncIssueNotice() {
  const count = usePlanSyncFailureCount();
  if (count === 0) return null;
  return (
    <View style={styles.container}>
      <StatusMessage
        status={{
          tone: "error",
          text: `${count} plan değişikliği sunucuya kaydedilemedi. Bu cihazda gördüğün plan ile diğer cihazların farklı olabilir; gerekirse planı yeniden düzenle.`,
        }}
      />
      <Button label="Anladım" variant="secondary" block={false} onPress={() => void dismissPlanSyncFailures()} />
    </View>
  );
}

const styles = themedStyles(() => ({
  container: { gap: 8, alignItems: "flex-start" },
}));

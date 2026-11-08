import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Pressable, Text, View } from "react-native";
import { mobileApi } from "@/api/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getMutationError } from "@/components/ui/QueryState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { EmailVerification } from "./EmailVerification";
import { useAuth } from "@/state/AuthSession";
import { mobileTheme, themedStyles } from "@/theme";

function providerLabel(providers?: string[]) {
  if (!providers || providers.length === 0) return "İvme Hesabı";
  const names = providers.map(provider =>
    provider === "google" ? "Google" : provider === "password" ? "E-posta" : provider
  );
  return names.join(" · ");
}

type AccountCardProps = {
  activeModuleCount?: number;
  themeName?: string;
  notificationsOn?: boolean;
  onSelectTab?: (tab: "appearance" | "notifications" | "modules") => void;
};

/** Instagram/GitHub tarzı profil hero kartı: Avatar, rozetler ve 3 hızlı durum sayacı. */
export function AccountCard({
  activeModuleCount = 0,
  themeName = "Kil",
  notificationsOn = false,
  onSelectTab,
}: AccountCardProps) {
  const auth = useAuth();
  const isUser = auth.status === "user";
  const me = useQuery({
    queryKey: ["auth", "me"],
    queryFn: mobileApi.getCurrentUser,
    enabled: isUser,
    staleTime: 5 * 60_000,
  });
  const user = me.data?.data;
  const meOffline = isUser && !user && me.fetchStatus === "paused";
  const meFailed = isUser && !user && !meOffline && me.isError;
  const pendingName = meOffline ? "Çevrimdışısın" : meFailed ? "Hesap bilgilerin alınamadı" : "Hesabın yükleniyor…";
  const pendingCaption = meOffline
    ? "Bağlantı gelince hesap bilgilerin eşitlenecek."
    : meFailed
      ? getMutationError(me.error, "Bağlantını kontrol edip yeniden dene.")
      : "";

  const initial = user?.email ? user.email.charAt(0).toUpperCase() : null;

  return (
    <Card>
      <View style={styles.heroRow}>
        <View style={styles.avatar}>
          {initial ? (
            <Text style={styles.avatarText}>{initial}</Text>
          ) : (
            <Ionicons name={isUser ? "person" : "person-outline"} size={28} color={mobileTheme.colors.primary} />
          )}
        </View>
        <View style={styles.identityCopy}>
          <Text style={styles.name} numberOfLines={1}>
            {isUser ? (user?.email ?? pendingName) : "Giriş yapılmadı"}
          </Text>
          {isUser && user ? (
            <View style={styles.badgeRow}>
              <View style={styles.badge}>
                <Ionicons
                  name={user.providers.includes("google") ? "logo-google" : "mail-outline"}
                  size={12}
                  color={mobileTheme.colors.primary}
                />
                <Text style={styles.badgeText}>{providerLabel(user.providers)}</Text>
              </View>
              {user.emailConfirmed ? (
                <View style={[styles.badge, styles.badgeSuccess]}>
                  <Ionicons name="checkmark-circle" size={12} color={mobileTheme.colors.success} />
                  <Text style={[styles.badgeText, styles.badgeSuccessText]}>Doğrulandı</Text>
                </View>
              ) : null}
            </View>
          ) : (
            <Text style={styles.caption}>
              {isUser ? pendingCaption : "Kişisel planlarını ve ayarlarını eşitlemek için oturum aç."}
            </Text>
          )}
        </View>
      </View>

      {/* Instagram/GitHub tarzı 3 hızlı özet sayacı */}
      <View style={styles.statsRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${activeModuleCount} aktif alan, alanlar sekmesini aç`}
          onPress={() => onSelectTab?.("modules")}
          style={({ pressed }) => [styles.statTile, pressed && styles.pressed]}
        >
          <Text style={styles.statValue}>{activeModuleCount}</Text>
          <Text style={styles.statLabel}>Alanlar</Text>
        </Pressable>

        <View style={styles.statDivider} />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${themeName} teması, görünüm sekmesini aç`}
          onPress={() => onSelectTab?.("appearance")}
          style={({ pressed }) => [styles.statTile, pressed && styles.pressed]}
        >
          <Text numberOfLines={1} style={styles.statValue}>
            {themeName}
          </Text>
          <Text style={styles.statLabel}>Görünüm</Text>
        </Pressable>

        <View style={styles.statDivider} />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Bildirimler ${notificationsOn ? "açık" : "kapalı"}, bildirimler sekmesini aç`}
          onPress={() => onSelectTab?.("notifications")}
          style={({ pressed }) => [styles.statTile, pressed && styles.pressed]}
        >
          <Text style={styles.statValue}>{notificationsOn ? "Açık" : "Kapalı"}</Text>
          <Text style={styles.statLabel}>Bildirim</Text>
        </Pressable>
      </View>

      {meFailed ? (
        <Button label="Yeniden dene" variant="secondary" onPress={() => void me.refetch()} loading={me.isFetching} />
      ) : null}

      {isUser && user && !user.emailConfirmed ? <EmailVerification email={user.email} /> : null}
    </Card>
  );
}

/** Profil → Oturum: oturumu kapatma ve tüm cihazlardan çıkış yapma seçenekleri. */
export function SessionCard() {
  const auth = useAuth();
  const isUser = auth.status === "user";
  const signOut = useMutation({ mutationFn: auth.signOut });
  const signOutEverywhere = useMutation({ mutationFn: auth.signOutEverywhere });
  const busy = signOut.isPending || signOutEverywhere.isPending;

  return (
    <Card>
      <SectionHeader title="Hesap ve Güvenlik" />
      <StatusMessage
        status={
          signOutEverywhere.error
            ? { tone: "error", text: signOutEverywhere.error.message || "Çıkış yapılamadı." }
            : null
        }
      />
      <View style={styles.sessionActions}>
        <Button
          label={isUser ? "Çıkış yap" : "Giriş yap veya hesap oluştur"}
          variant="secondary"
          onPress={() => signOut.mutate()}
          loading={signOut.isPending}
          disabled={busy}
        />
        {isUser ? (
          <Button
            label="Tüm cihazlardan çıkış yap"
            variant="danger"
            onPress={() => signOutEverywhere.mutate()}
            loading={signOutEverywhere.isPending}
            disabled={busy}
          />
        ) : null}
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  heroRow: { flexDirection: "row", alignItems: "center", gap: 16 },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.primarySoft,
    borderWidth: 2,
    borderColor: mobileTheme.colors.primary,
  },
  avatarText: {
    ...mobileTheme.type.title,
    color: mobileTheme.colors.primary,
    fontWeight: "700",
  },
  identityCopy: { flex: 1, gap: 4 },
  name: { ...mobileTheme.type.bodyStrong, fontSize: 16, color: mobileTheme.colors.text },
  caption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
  badgeRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap", marginTop: 2 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: mobileTheme.radius.full,
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
  },
  badgeText: { ...mobileTheme.type.caption, color: mobileTheme.colors.textSecondary, fontWeight: "500" },
  badgeSuccess: {
    backgroundColor: mobileTheme.colors.surfaceRaised,
    borderColor: mobileTheme.colors.success,
  },
  badgeSuccessText: {
    color: mobileTheme.colors.success,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingTop: 12,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: mobileTheme.colors.border,
  },
  statTile: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    minHeight: 44,
  },
  statValue: {
    ...mobileTheme.type.bodyStrong,
    color: mobileTheme.colors.text,
    fontSize: 15,
  },
  statLabel: {
    ...mobileTheme.type.caption,
    color: mobileTheme.colors.textMuted,
    fontSize: 12,
  },
  statDivider: {
    width: 1,
    height: 22,
    backgroundColor: mobileTheme.colors.border,
    opacity: 0.7,
  },
  pressed: { opacity: 0.7 },
  sessionActions: { gap: 10 },
}));

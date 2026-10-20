import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Text, View } from "react-native";
import { mobileApi } from "@/api/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getMutationError } from "@/components/ui/QueryState";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { EmailVerification } from "./EmailVerification";
import { useAuth } from "@/state/AuthSession";
import { mobileTheme, themedStyles } from "@/theme";

function providerLabel(providers: string[]) {
  const names = providers.map(provider =>
    provider === "google" ? "Google" : provider === "password" ? "E-posta ve şifre" : provider
  );
  return names.length > 0 ? names.join(" · ") : "—";
}

/** Profil → Hesap: kim olarak girildiği ve oturumu kapatma seçenekleri. */
export function AccountCard() {
  const auth = useAuth();
  const isUser = auth.status === "user";
  const me = useQuery({
    queryKey: ["auth", "me"],
    queryFn: mobileApi.getCurrentUser,
    enabled: isUser,
    staleTime: 5 * 60_000,
  });
  const signOut = useMutation({ mutationFn: auth.signOut });
  const signOutEverywhere = useMutation({ mutationFn: auth.signOutEverywhere });
  const busy = signOut.isPending || signOutEverywhere.isPending;
  const user = me.data?.data;
  // Hesap bilgisi hiç gelmediyse "yükleniyor" yazısında takılı kalmasın: çevrimdışılık ve hata ayrı gösterilir.
  const meOffline = isUser && !user && me.fetchStatus === "paused";
  const meFailed = isUser && !user && !meOffline && me.isError;
  const pendingName = meOffline ? "Çevrimdışısın" : meFailed ? "Hesap bilgilerin alınamadı" : "Hesabın yükleniyor…";
  const pendingCaption = meOffline
    ? "Bağlantı gelince hesap bilgilerin yüklenecek."
    : meFailed
      ? getMutationError(me.error, "Bağlantını kontrol edip yeniden dene.")
      : "";

  return (
    <Card>
      <SectionHeader title="Hesap" />
      <View style={styles.identity}>
        <View style={styles.avatar}>
          <Ionicons name={isUser ? "person" : "person-outline"} size={22} color={mobileTheme.colors.primaryDeep} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.name} numberOfLines={1}>
            {isUser ? (user?.email ?? pendingName) : "Misafir"}
          </Text>
          <Text style={styles.caption}>
            {isUser
              ? user
                ? `Giriş yöntemi: ${providerLabel(user.providers)}`
                : pendingCaption
              : "Kayıtların geliştirme sunucusundaki ortak deneme hesabına gider."}
          </Text>
        </View>
      </View>
      {meFailed ? (
        <Button label="Yeniden dene" variant="secondary" onPress={() => void me.refetch()} loading={me.isFetching} />
      ) : null}
      {isUser && user && !user.emailConfirmed ? <EmailVerification email={user.email} /> : null}
      <StatusMessage
        status={
          signOutEverywhere.error
            ? { tone: "error", text: signOutEverywhere.error.message || "Çıkış yapılamadı." }
            : null
        }
      />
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
    </Card>
  );
}

const styles = themedStyles(() => ({
  identity: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: mobileTheme.colors.primarySoft,
  },
  copy: { flex: 1, gap: 2 },
  name: { ...mobileTheme.type.bodyStrong, color: mobileTheme.colors.text },
  caption: { ...mobileTheme.type.caption, color: mobileTheme.colors.textMuted },
}));

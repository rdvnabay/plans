import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import {
  focusedMinutes,
  formatDuration,
  formatTarget,
  getFocusTimerView,
  logicalMinutesOfDay,
  parseClock,
  type FocusTimerState,
  type PlanBlock,
} from "@personalhub/shared";
import { Card } from "@/components/ui/Card";
import { useNow } from "@/hooks/useNow";
import { mobileTheme, themedStyles } from "@/theme";

export interface TodayDynamicIslandNowNextCardProps {
  current?: PlanBlock;
  next?: PlanBlock;
  anytime?: PlanBlock;
  nowMinutes?: number;
  hasBlocks?: boolean;
  dateKey?: string;
  timer?: FocusTimerState | null;
  onPause?: (block: PlanBlock) => void;
  onResume?: () => void;
  onFinish?: (block: PlanBlock, minutes: number) => void;
  onExtend?: (block: PlanBlock) => void;
  onComplete?: (block: PlanBlock) => void;
  onPlan?: () => void;
  onOpenPlan?: () => void;
  onPlanTomorrow?: () => void;
}

export function TodayDynamicIslandNowNextCard({
  current,
  next,
  anytime,
  nowMinutes,
  hasBlocks,
  dateKey,
  timer,
  onPause,
  onResume,
  onFinish,
  onExtend,
  onComplete,
  onPlan,
  onOpenPlan,
  onPlanTomorrow,
}: TodayDynamicIslandNowNextCardProps = {}) {
  // Prototip mod (prop verilmediğinde Test3 ekranında çalışan yerel state)
  const isControlled =
    current !== undefined ||
    next !== undefined ||
    anytime !== undefined ||
    hasBlocks !== undefined ||
    timer !== undefined;

  const [mockRemainingMinutes, setMockRemainingMinutes] = useState(24);
  const [mockTotalMinutes, setMockTotalMinutes] = useState(50);
  const [mockIsPaused, setMockIsPaused] = useState(false);

  const now = useNow(1000);

  // Kontrollü mod (Gerçek Today verisi)
  if (isControlled) {
    if (current) {
      const timerView = dateKey ? getFocusTimerView(current, dateKey, timer ?? null, now.getTime()) : null;
      const currentStartMin = parseClock(current.start) ?? 0;
      const currentEndMin = parseClock(current.end) ?? 0;
      const fallbackTotal = currentEndMin > currentStartMin ? currentEndMin - currentStartMin : 50;
      const totalMinutes = timerView ? Math.max(1, Math.round(timerView.totalSeconds / 60)) : fallbackTotal;

      const fallbackElapsed = Math.max(0, (nowMinutes ?? logicalMinutesOfDay(now)) - currentStartMin);
      const remainingMinutes = timerView
        ? Math.max(0, Math.ceil(timerView.remainingSeconds / 60))
        : Math.max(0, totalMinutes - fallbackElapsed);

      const progress = timerView
        ? timerView.totalSeconds > 0
          ? Math.min(1, Math.max(0, timerView.elapsedSeconds / timerView.totalSeconds))
          : 1
        : Math.min(1, Math.max(0, fallbackElapsed / totalMinutes));

      const isPaused = timerView ? timerView.paused : false;
      const isFinished = timerView ? timerView.finished : remainingMinutes <= 0;
      const elapsedMinutes = timerView ? focusedMinutes(timerView) : fallbackElapsed;

      return (
        <Card>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderLeft}>
              <View style={styles.headerIconWrapper}>
                <Ionicons name="radio-outline" size={18} color={mobileTheme.colors.primary} />
              </View>
              <View>
                <Text style={styles.cardTitle}>Şimdi & Sırada</Text>
                <Text style={styles.cardSubtitle}>Şu anki odak ve sıradaki plan</Text>
              </View>
            </View>
          </View>

          {/* NOW (Şu An) Kapsülü */}
          <View style={styles.nowHeroCard}>
            <View style={styles.nowBadgeRow}>
              <View
                style={[
                  styles.liveIndicator,
                  {
                    backgroundColor:
                      isPaused || isFinished ? mobileTheme.colors.warning : mobileTheme.colors.success,
                  },
                ]}
              />
              <Text
                style={[
                  styles.liveText,
                  { color: isPaused || isFinished ? mobileTheme.colors.warning : mobileTheme.colors.success },
                ]}
              >
                {isPaused ? "DURAKLATILDI" : isFinished ? "SÜRE DOLDU" : "AKTİF ODAK"}
              </Text>
              <View style={styles.spacer} />
              {!isFinished ? (
                <Text style={styles.timerCountdown}>
                  {remainingMinutes > 0 ? `${remainingMinutes} dk kaldı` : "Tamamlandı!"}
                </Text>
              ) : null}
            </View>

            <Text style={styles.nowTaskTitle}>{current.title}</Text>
            <View style={styles.nowMetaRow}>
              <View style={styles.metaItem}>
                <Ionicons
                  name={current.start && current.end ? "time-outline" : "calendar-outline"}
                  size={13}
                  color={mobileTheme.colors.textMuted}
                />
                <Text style={styles.metaItemText}>
                  {current.start && current.end ? `${current.start} - ${current.end}` : "Gün içinde"}
                </Text>
              </View>
              {current.category ? (
                <View style={styles.metaItem}>
                  <Ionicons name="pricetag-outline" size={13} color={mobileTheme.colors.textMuted} />
                  <Text style={styles.metaItemText}>{current.category}</Text>
                </View>
              ) : null}
              {current.target ? (
                <View style={styles.metaItem}>
                  <Ionicons name="flag-outline" size={13} color={mobileTheme.colors.textMuted} />
                  <Text style={styles.metaItemText}>{formatTarget(current.target)}</Text>
                </View>
              ) : null}
            </View>

            <View style={styles.progressContainer}>
              <View style={styles.progressBarTrack}>
                <View style={[styles.progressBarFill, { width: `${Math.round(progress * 100)}%` }]} />
              </View>
              <View style={styles.progressLabelRow}>
                <Text style={styles.progressMicroText}>{Math.round(progress * 100)}% tamamlandı</Text>
                <Text style={styles.progressMicroText}>Hedef: {totalMinutes} dk</Text>
              </View>
            </View>

            {/* Hızlı Aksiyon Butonları */}
            <View style={styles.actionRow}>
              {isPaused ? (
                <Pressable
                  style={styles.actionBtn}
                  onPress={onResume}
                  accessibilityRole="button"
                  accessibilityLabel="Odağı devam ettir"
                >
                  <Ionicons name="play" size={16} color={mobileTheme.colors.text} />
                  <Text style={styles.actionBtnText}>Devam Et</Text>
                </Pressable>
              ) : (
                <Pressable
                  style={styles.actionBtn}
                  onPress={() => onPause?.(current)}
                  accessibilityRole="button"
                  accessibilityLabel="Odağı duraklat"
                >
                  <Ionicons name="pause" size={16} color={mobileTheme.colors.text} />
                  <Text style={styles.actionBtnText}>Duraklat</Text>
                </Pressable>
              )}

              {onExtend ? (
                <Pressable
                  style={styles.actionBtn}
                  onPress={() => onExtend(current)}
                  accessibilityRole="button"
                  accessibilityLabel="Süreyi 15 dakika uzat"
                >
                  <Ionicons name="add-circle-outline" size={16} color={mobileTheme.colors.text} />
                  <Text style={styles.actionBtnText}>+15 Dk</Text>
                </Pressable>
              ) : null}

              <Pressable
                style={[styles.actionBtn, styles.actionBtnSuccess]}
                onPress={() => (onFinish ? onFinish(current, elapsedMinutes) : onComplete?.(current))}
                accessibilityRole="button"
                accessibilityLabel="Mevcut odağı tamamla"
              >
                <Ionicons name="checkmark-circle" size={16} color={mobileTheme.colors.success} />
                <Text style={[styles.actionBtnText, { color: mobileTheme.colors.success }]}>Tamamla</Text>
              </Pressable>
            </View>
          </View>

          {/* NEXT (Sırada) Şeridi */}
          {next ? (
            <View style={styles.nextBar}>
              <View style={styles.nextIconBox}>
                <Text style={styles.nextTag}>SIRADA</Text>
              </View>

              <View style={styles.nextInfo}>
                <Text style={styles.nextTime}>
                  {next.start} - {next.end}
                  {current.end && next.start && (parseClock(next.start) ?? 0) > (parseClock(current.end) ?? 0)
                    ? ` (${(parseClock(next.start) ?? 0) - (parseClock(current.end) ?? 0)} dk mola sonrası)`
                    : ""}
                </Text>
                <Text style={styles.nextTitle} numberOfLines={1}>
                  {next.title}
                </Text>
              </View>

              <View style={styles.prepPill}>
                <Text style={styles.prepPillText}>{next.target ? formatTarget(next.target) : next.category}</Text>
              </View>
            </View>
          ) : anytime ? (
            <View style={styles.nextBar}>
              <View style={styles.nextIconBox}>
                <Text style={styles.nextTag}>GÜN İÇİNDE</Text>
              </View>

              <View style={styles.nextInfo}>
                <Text style={styles.nextTime}>Saatsiz Plan</Text>
                <Text style={styles.nextTitle} numberOfLines={1}>
                  {anytime.title}
                </Text>
              </View>

              <View style={styles.prepPill}>
                <Text style={styles.prepPillText}>{anytime.category}</Text>
              </View>
            </View>
          ) : (
            <View style={styles.nextBar}>
              <View style={styles.nextIconBox}>
                <Text style={styles.nextTag}>GÜN</Text>
              </View>
              <View style={styles.nextInfo}>
                <Text style={styles.nextTime}>Son Blok</Text>
                <Text style={styles.nextTitle}>Günün son planındasın</Text>
              </View>
            </View>
          )}
        </Card>
      );
    }

    // Aktif bir blok yok ancak sırada bir blok var
    if (next) {
      const startsIn = (parseClock(next.start) ?? (nowMinutes ?? 0)) - (nowMinutes ?? 0);
      return (
        <Card>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderLeft}>
              <View style={styles.headerIconWrapper}>
                <Ionicons name="radio-outline" size={18} color={mobileTheme.colors.primary} />
              </View>
              <View>
                <Text style={styles.cardTitle}>Şimdi & Sırada</Text>
                <Text style={styles.cardSubtitle}>Sıradaki plan ve hazırlık</Text>
              </View>
            </View>
          </View>

          <View style={styles.nowHeroCard}>
            <View style={styles.nowBadgeRow}>
              <View style={[styles.liveIndicator, { backgroundColor: mobileTheme.colors.primary }]} />
              <Text style={[styles.liveText, { color: mobileTheme.colors.primary }]}>SIRADAKİ ODAK</Text>
              <View style={styles.spacer} />
              <Text style={styles.timerCountdown}>{formatDuration(startsIn)} sonra</Text>
            </View>

            <Text style={styles.nowTaskTitle}>{next.title}</Text>
            <View style={styles.nowMetaRow}>
              <View style={styles.metaItem}>
                <Ionicons name="time-outline" size={13} color={mobileTheme.colors.textMuted} />
                <Text style={styles.metaItemText}>
                  {next.start} - {next.end}
                </Text>
              </View>
              {next.category ? (
                <View style={styles.metaItem}>
                  <Ionicons name="pricetag-outline" size={13} color={mobileTheme.colors.textMuted} />
                  <Text style={styles.metaItemText}>{next.category}</Text>
                </View>
              ) : null}
              {next.target ? (
                <View style={styles.metaItem}>
                  <Ionicons name="flag-outline" size={13} color={mobileTheme.colors.textMuted} />
                  <Text style={styles.metaItemText}>{formatTarget(next.target)}</Text>
                </View>
              ) : null}
            </View>

            <View style={styles.actionRow}>
              <Pressable
                style={styles.actionBtn}
                onPress={onOpenPlan}
                accessibilityRole="button"
                accessibilityLabel="Planı gör"
              >
                <Ionicons name="calendar-outline" size={16} color={mobileTheme.colors.text} />
                <Text style={styles.actionBtnText}>Planı Gör</Text>
              </Pressable>

              <Pressable
                style={[styles.actionBtn, styles.actionBtnSuccess]}
                onPress={() => onComplete?.(next)}
                accessibilityRole="button"
                accessibilityLabel="Planı tamamla"
              >
                <Ionicons name="checkmark-circle" size={16} color={mobileTheme.colors.success} />
                <Text style={[styles.actionBtnText, { color: mobileTheme.colors.success }]}>Tamamla</Text>
              </Pressable>
            </View>
          </View>

          {anytime ? (
            <View style={styles.nextBar}>
              <View style={styles.nextIconBox}>
                <Text style={styles.nextTag}>GÜN İÇİNDE</Text>
              </View>
              <View style={styles.nextInfo}>
                <Text style={styles.nextTime}>Saatsiz Görev</Text>
                <Text style={styles.nextTitle} numberOfLines={1}>
                  {anytime.title}
                </Text>
              </View>
              <View style={styles.prepPill}>
                <Text style={styles.prepPillText}>{anytime.category}</Text>
              </View>
            </View>
          ) : null}
        </Card>
      );
    }

    // Yalnızca gün içinde yapılacak bir plan varsa
    if (anytime) {
      return (
        <Card>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderLeft}>
              <View style={styles.headerIconWrapper}>
                <Ionicons name="radio-outline" size={18} color={mobileTheme.colors.primary} />
              </View>
              <View>
                <Text style={styles.cardTitle}>Şimdi & Sırada</Text>
                <Text style={styles.cardSubtitle}>Gün içinde yapılacaklar</Text>
              </View>
            </View>
          </View>

          <View style={styles.nowHeroCard}>
            <View style={styles.nowBadgeRow}>
              <View style={[styles.liveIndicator, { backgroundColor: mobileTheme.colors.primary }]} />
              <Text style={[styles.liveText, { color: mobileTheme.colors.primary }]}>GÜN İÇİNDE</Text>
              <View style={styles.spacer} />
              <Text style={styles.timerCountdown}>Serbest Zaman</Text>
            </View>

            <Text style={styles.nowTaskTitle}>{anytime.title}</Text>
            <View style={styles.nowMetaRow}>
              <View style={styles.metaItem}>
                <Ionicons name="calendar-outline" size={13} color={mobileTheme.colors.textMuted} />
                <Text style={styles.metaItemText}>Gün içinde</Text>
              </View>
              {anytime.category ? (
                <View style={styles.metaItem}>
                  <Ionicons name="pricetag-outline" size={13} color={mobileTheme.colors.textMuted} />
                  <Text style={styles.metaItemText}>{anytime.category}</Text>
                </View>
              ) : null}
              {anytime.target ? (
                <View style={styles.metaItem}>
                  <Ionicons name="flag-outline" size={13} color={mobileTheme.colors.textMuted} />
                  <Text style={styles.metaItemText}>{formatTarget(anytime.target)}</Text>
                </View>
              ) : null}
            </View>

            <View style={styles.actionRow}>
              <Pressable
                style={[styles.actionBtn, styles.actionBtnSuccess]}
                onPress={() => onComplete?.(anytime)}
                accessibilityRole="button"
                accessibilityLabel="Planı tamamladım"
              >
                <Ionicons name="checkmark-circle" size={16} color={mobileTheme.colors.success} />
                <Text style={[styles.actionBtnText, { color: mobileTheme.colors.success }]}>Tamamladım</Text>
              </Pressable>

              <Pressable
                style={styles.actionBtn}
                onPress={onOpenPlan}
                accessibilityRole="button"
                accessibilityLabel="Planı gör"
              >
                <Ionicons name="calendar-outline" size={16} color={mobileTheme.colors.text} />
                <Text style={styles.actionBtnText}>Planı Gör</Text>
              </Pressable>
            </View>
          </View>
        </Card>
      );
    }

    // Hiç plan kalmadı veya gün henüz planlanmadı
    return (
      <Card>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <View style={styles.headerIconWrapper}>
              <Ionicons name="radio-outline" size={18} color={mobileTheme.colors.primary} />
            </View>
            <View>
              <Text style={styles.cardTitle}>Şimdi & Sırada</Text>
              <Text style={styles.cardSubtitle}>
                {hasBlocks ? "Günün tüm planları tamamlandı" : "Günün henüz planlanmadı"}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.nowHeroCard}>
          <View style={styles.nowBadgeRow}>
            <View
              style={[
                styles.liveIndicator,
                { backgroundColor: hasBlocks ? mobileTheme.colors.success : mobileTheme.colors.primary },
              ]}
            />
            <Text
              style={[
                styles.liveText,
                { color: hasBlocks ? mobileTheme.colors.success : mobileTheme.colors.primary },
              ]}
            >
              {hasBlocks ? "BUGÜN TAMAM" : "BAŞLAYALIM"}
            </Text>
            <View style={styles.spacer} />
            <Text style={styles.timerCountdown}>{hasBlocks ? "Tebrikler!" : "Plan Yok"}</Text>
          </View>

          <Text style={styles.nowTaskTitle}>{hasBlocks ? "Bugünün planlarını bitirdin! 🎉" : "Gününü planla"}</Text>
          <Text style={styles.nowTaskMeta}>
            {hasBlocks ? "Yarın için bir plan ekleyerek güne hazır başla." : "Ne yapacağını ve hedefini seç; gerisi kolay."}
          </Text>

          <View style={styles.actionRow}>
            <Pressable
              style={[styles.actionBtn, styles.actionBtnSuccess]}
              onPress={hasBlocks ? onPlanTomorrow : onPlan}
              accessibilityRole="button"
              accessibilityLabel={hasBlocks ? "Yarını planla" : "Plan ekle"}
            >
              <Ionicons
                name={hasBlocks ? "calendar-outline" : "add-circle-outline"}
                size={16}
                color={mobileTheme.colors.success}
              />
              <Text style={[styles.actionBtnText, { color: mobileTheme.colors.success }]}>
                {hasBlocks ? "Yarını Planla" : "Plan Ekle"}
              </Text>
            </Pressable>
          </View>
        </View>
      </Card>
    );
  }

  // --- PROTOTİP / TEST 3 VİTRİN MODU (Prop verilmediğinde çalışır) ---
  const progress = Math.min(1, Math.max(0, (mockTotalMinutes - mockRemainingMinutes) / mockTotalMinutes));

  const handleAddTenMinutes = () => {
    setMockRemainingMinutes(prev => prev + 10);
    setMockTotalMinutes(prev => prev + 10);
  };

  const handleCompleteCurrent = () => {
    setMockRemainingMinutes(0);
  };

  return (
    <Card>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <View style={styles.headerIconWrapper}>
            <Ionicons name="radio-outline" size={18} color={mobileTheme.colors.primary} />
          </View>
          <View>
            <Text style={styles.cardTitle}>Şimdi & Sırada</Text>
            <Text style={styles.cardSubtitle}>Şu anki odak ve sıradaki plan</Text>
          </View>
        </View>
      </View>

      {/* NOW (Şu An) Kapsülü */}
      <View style={styles.nowHeroCard}>
        <View style={styles.nowBadgeRow}>
          <View
            style={[
              styles.liveIndicator,
              { backgroundColor: mockIsPaused ? mobileTheme.colors.warning : mobileTheme.colors.success },
            ]}
          />
          <Text
            style={[
              styles.liveText,
              { color: mockIsPaused ? mobileTheme.colors.warning : mobileTheme.colors.success },
            ]}
          >
            {mockIsPaused ? "DURAKLATILDI" : "AKTİF ODAK"}
          </Text>
          <View style={styles.spacer} />
          <Text style={styles.timerCountdown}>
            {mockRemainingMinutes > 0 ? `${mockRemainingMinutes} dk kaldı` : "Tamamlandı!"}
          </Text>
        </View>

        <Text style={styles.nowTaskTitle}>API Mimarisi & Endpoint Dokümantasyonu</Text>
        <View style={styles.nowMetaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={13} color={mobileTheme.colors.textMuted} />
            <Text style={styles.metaItemText}>14:00 - 14:50</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="pricetag-outline" size={13} color={mobileTheme.colors.textMuted} />
            <Text style={styles.metaItemText}>Derin Çalışma (Deep Work)</Text>
          </View>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressBarTrack}>
            <View style={[styles.progressBarFill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
          <View style={styles.progressLabelRow}>
            <Text style={styles.progressMicroText}>{Math.round(progress * 100)}% tamamlandı</Text>
            <Text style={styles.progressMicroText}>Hedef: {mockTotalMinutes} dk</Text>
          </View>
        </View>

        {/* Hızlı Aksiyon Butonları */}
        <View style={styles.actionRow}>
          <Pressable
            style={styles.actionBtn}
            onPress={() => setMockIsPaused(prev => !prev)}
            accessibilityRole="button"
            accessibilityLabel={mockIsPaused ? "Odağı devam ettir" : "Odağı duraklat"}
          >
            <Ionicons name={mockIsPaused ? "play" : "pause"} size={16} color={mobileTheme.colors.text} />
            <Text style={styles.actionBtnText}>{mockIsPaused ? "Devam Et" : "Duraklat"}</Text>
          </Pressable>

          <Pressable
            style={styles.actionBtn}
            onPress={handleAddTenMinutes}
            accessibilityRole="button"
            accessibilityLabel="Süreyi 10 dakika uzat"
          >
            <Ionicons name="add-circle-outline" size={16} color={mobileTheme.colors.text} />
            <Text style={styles.actionBtnText}>+10 Dk</Text>
          </Pressable>

          <Pressable
            style={[styles.actionBtn, styles.actionBtnSuccess]}
            onPress={handleCompleteCurrent}
            accessibilityRole="button"
            accessibilityLabel="Mevcut odağı tamamla"
          >
            <Ionicons name="checkmark-circle" size={16} color={mobileTheme.colors.success} />
            <Text style={[styles.actionBtnText, { color: mobileTheme.colors.success }]}>Tamamla</Text>
          </Pressable>
        </View>
      </View>

      {/* NEXT (Sırada) Şeridi */}
      <View style={styles.nextBar}>
        <View style={styles.nextIconBox}>
          <Text style={styles.nextTag}>SIRADA</Text>
        </View>

        <View style={styles.nextInfo}>
          <Text style={styles.nextTime}>15:00 - 15:30 (10 dk mola sonrası)</Text>
          <Text style={styles.nextTitle} numberOfLines={1}>
            Mobil Ekran İncelemesi & Testleri
          </Text>
        </View>

        <View style={styles.prepPill}>
          <Text style={styles.prepPillText}>Hazırlık Gerekli</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = themedStyles(() => ({
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  cardSubtitle: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  nowHeroCard: {
    padding: 14,
    borderRadius: 12,
    backgroundColor: mobileTheme.colors.surfaceSoft,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    marginBottom: 10,
  },
  nowBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  liveIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  liveText: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  spacer: {
    flex: 1,
  },
  timerCountdown: {
    fontSize: 12,
    fontWeight: "700",
    color: mobileTheme.colors.text,
  },
  nowTaskTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: mobileTheme.colors.text,
    marginBottom: 4,
  },
  nowTaskMeta: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
    marginBottom: 10,
  },
  nowMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaItemText: {
    fontSize: 12,
    color: mobileTheme.colors.textMuted,
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressBarTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: mobileTheme.colors.border,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: mobileTheme.colors.primary,
    borderRadius: 3,
  },
  progressLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  progressMicroText: {
    fontSize: 11,
    color: mobileTheme.colors.textMuted,
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "flex-start",
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: mobileTheme.colors.surface,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    gap: 6,
  },
  actionBtnSuccess: {
    borderColor: mobileTheme.colors.success,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  nextBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: mobileTheme.colors.border,
    backgroundColor: mobileTheme.colors.surface,
    gap: 10,
  },
  nextIconBox: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  nextTag: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.5,
    color: mobileTheme.colors.textMuted,
  },
  nextInfo: {
    flex: 1,
  },
  nextTime: {
    fontSize: 11,
    fontWeight: "700",
    color: mobileTheme.colors.primary,
    marginBottom: 2,
  },
  nextTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: mobileTheme.colors.text,
  },
  prepPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: mobileTheme.colors.surfaceSoft,
  },
  prepPillText: {
    fontSize: 10,
    fontWeight: "700",
    color: mobileTheme.colors.warning,
  },
}));

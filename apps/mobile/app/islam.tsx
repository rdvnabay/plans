import { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { PrayerTrackingDayDto, UpsertPrayerTrackingPayload } from "@personalhub/api-client";
import { Screen } from "@/components/Screen";
import { BodyText, Choice, InlineError, Loading, Metric, ModuleHeader, Panel, Row, SectionTitle } from "@/components/ModulePrimitives";
import { monthDateKey, MonthlyCalendar, shiftMonth } from "@/components/MonthlyCalendar";
import { MobileApiError, mobileApi } from "@/api/client";
import { mobileTheme } from "@/theme";

const keys = ["fajrSunnahBefore", "fajrFard", "dhuhrSunnahBefore", "dhuhrFard", "dhuhrSunnahAfter", "asrSunnahBefore", "asrFard", "maghribFard", "maghribSunnahAfter", "ishaSunnahBefore", "ishaFard", "ishaSunnahAfter", "ishaWitr"] as const;
type PrayerKey = typeof keys[number];
type IslamView = "daily" | "calendar" | "analytics";
const emptyDay = (date: string): UpsertPrayerTrackingPayload => ({ date, fajrSunnahBefore: false, fajrFard: false, dhuhrSunnahBefore: false, dhuhrFard: false, dhuhrSunnahAfter: false, asrSunnahBefore: false, asrFard: false, maghribFard: false, maghribSunnahAfter: false, ishaSunnahBefore: false, ishaFard: false, ishaSunnahAfter: false, ishaWitr: false });
const prayers: { title: string; rows: [PrayerKey, string][] }[] = [
  { title: "Sabah", rows: [["fajrSunnahBefore", "Sünnet"], ["fajrFard", "Farz"]] },
  { title: "Öğle", rows: [["dhuhrSunnahBefore", "İlk sünnet"], ["dhuhrFard", "Farz"], ["dhuhrSunnahAfter", "Son sünnet"]] },
  { title: "İkindi", rows: [["asrSunnahBefore", "Sünnet"], ["asrFard", "Farz"]] },
  { title: "Akşam", rows: [["maghribFard", "Farz"], ["maghribSunnahAfter", "Sünnet"]] },
  { title: "Yatsı", rows: [["ishaSunnahBefore", "İlk sünnet"], ["ishaFard", "Farz"], ["ishaSunnahAfter", "Son sünnet"], ["ishaWitr", "Vitir"]] },
];
const today = () => monthDateKey(new Date());
const monthRange = (month: Date) => ({ from: `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-01`, to: `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-${new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()}` });
const dayProgress = (day?: PrayerTrackingDayDto | UpsertPrayerTrackingPayload) => day ? keys.filter(key => day[key]).length : 0;
export default function IslamScreen() {
  const [view, setView] = useState<IslamView>("daily"); const [month, setMonth] = useState(() => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1, 12); }); const [selectedDate, setSelectedDate] = useState(today());
  const [days, setDays] = useState<PrayerTrackingDayDto[]>([]); const [day, setDay] = useState<UpsertPrayerTrackingPayload>(emptyDay(today())); const [error, setError] = useState(""); const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [message, setMessage] = useState("");
  const loadMonth = useCallback(async (selectedMonth: Date) => { setLoading(true); setError(""); try { const range = monthRange(selectedMonth); setDays((await mobileApi.getPrayerTracking(range.from, range.to)).data); } catch (e) { setError(e instanceof MobileApiError ? e.message : "Namaz takvimi yüklenemedi."); } finally { setLoading(false); } }, []);
  useEffect(() => { void loadMonth(month); }, [loadMonth, month]);
  useEffect(() => { const existing = days.find(item => item.date.slice(0, 10) === selectedDate); setDay(existing ? { ...existing } : emptyDay(selectedDate)); }, [days, selectedDate]);
  const toggle = async (key: PrayerKey) => { const previous = day; const next = { ...day, [key]: !day[key] }; setDay(next); setSaving(true); setMessage(""); try { const saved = await mobileApi.savePrayerTracking(next); setDays(current => [...current.filter(item => item.date.slice(0, 10) !== selectedDate), saved.data]); } catch (e) { setDay(previous); setMessage(e instanceof MobileApiError ? e.message : "Kayıt kaydedilemedi."); } finally { setSaving(false); } };
  const values = useMemo(() => Object.fromEntries(days.map(item => [item.date.slice(0, 10), dayProgress(item)])), [days]);
  const selectedProgress = dayProgress(day); const monthChecks = days.reduce((sum, item) => sum + dayProgress(item), 0); const possibleChecks = days.length * keys.length;
  const shiftDay = (delta: number) => { const d = new Date(`${selectedDate}T12:00:00`); d.setDate(d.getDate() + delta); setSelectedDate(monthDateKey(d)); };
  return <Screen><ModuleHeader title="İslami gelişim" subtitle="Namazlarını takip et, takvimde günlerini gözden geçir." />
    <Row>{([["daily", "Günlük"], ["calendar", "Takvim"], ["analytics", "İstatistik"]] as [IslamView, string][]).map(([id, label]) => <Choice key={id} label={label} selected={view === id} onPress={() => setView(id)} />)}</Row>
    {error ? <InlineError message={error} onRetry={() => void loadMonth(month)} /> : loading ? <Loading /> : view === "daily" ? <>
      <Panel><Row><Choice label="‹ Önceki gün" selected={false} onPress={() => shiftDay(-1)} /><View style={styles.date}><Text style={styles.dateText}>{new Date(`${selectedDate}T12:00:00`).toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}</Text></View><Choice label="Sonraki ›" selected={false} onPress={() => shiftDay(1)} /></Row><View style={styles.progressTrack}><View style={[styles.progress, { width: `${Math.round(selectedProgress / keys.length * 100)}%` }]} /></View><BodyText muted>{selectedProgress}/{keys.length} kayıt tamamlandı{saving ? " · Kaydediliyor…" : ""}</BodyText></Panel>
      {prayers.map(prayer => <Panel key={prayer.title}><SectionTitle>{prayer.title}</SectionTitle><View style={styles.prayerRows}>{prayer.rows.map(([key, label]) => <View key={key} style={styles.prayerRow}><Text style={styles.partLabel}>{label}</Text><Choice label={day[key] ? "✓ Tamamlandı" : "İşaretle"} selected={day[key]} onPress={() => void toggle(key)} /></View>)}</View></Panel>)}
      {message ? <BodyText muted>{message}</BodyText> : null}
    </> : view === "calendar" ? <>
      <MonthlyCalendar month={month} values={values} selectedDate={selectedDate} onSelect={setSelectedDate} onMonthChange={next => { setMonth(next); if (next.getMonth() !== month.getMonth() || next.getFullYear() !== month.getFullYear()) setSelectedDate(monthDateKey(next)); }} valueLabel="işaret" />
      <Panel><SectionTitle>{new Date(`${selectedDate}T12:00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}</SectionTitle><BodyText>{values[selectedDate] ?? 0}/{keys.length} ibadet işaretlendi</BodyText><Choice label="Bu günün kayıtlarını aç" selected={false} onPress={() => setView("daily")} /></Panel>
    </> : <>
      <Row><Metric label="Kayıtlı gün" value={String(days.length)} /><Metric label="Tamamlanan işaret" value={String(monthChecks)} /><Metric label="Aylık oran" value={`${possibleChecks ? Math.round(monthChecks / possibleChecks * 100) : 0}%`} /></Row>
      <Panel><SectionTitle>Aylık tamamlama</SectionTitle><BodyText muted>{month.toLocaleDateString("tr-TR", { month: "long", year: "numeric" })} · her gün 13 namaz bölümü üzerinden hesaplanır.</BodyText><MonthlyCalendar month={month} values={values} selectedDate={selectedDate} onSelect={date => { setSelectedDate(date); setView("calendar"); }} onMonthChange={setMonth} valueLabel="işaret" /></Panel>
    </>}
  </Screen>;
}
const styles = StyleSheet.create({ date: { flex: 1, alignItems: "center" }, dateText: { color: mobileTheme.colors.text, fontSize: 12, fontWeight: "600", textAlign: "center" }, progressTrack: { height: 6, backgroundColor: mobileTheme.colors.border, borderRadius: 3, overflow: "hidden" }, progress: { height: "100%", backgroundColor: mobileTheme.colors.primary }, prayerRows: { gap: 6 }, prayerRow: { minHeight: 42, flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }, partLabel: { color: mobileTheme.colors.textSecondary, fontSize: 13 } });

import { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { LanguageProfileDto, VocabularyCardDto } from "@personalhub/api-client";
import { Screen } from "@/components/Screen";
import { Action, BodyText, Field, InlineError, Loading, ModuleHeader, Panel, Row, SectionTitle } from "@/components/ModulePrimitives";
import { MobileApiError, mobileApi } from "@/api/client";
import { mobileTheme } from "@/theme";

export default function LanguageScreen() {
  const [profiles, setProfiles] = useState<LanguageProfileDto[]>([]);
  const [cards, setCards] = useState<VocabularyCardDto[]>([]);
  const [selectedCode, setSelectedCode] = useState("en");
  const [word, setWord] = useState(""); const [meaning, setMeaning] = useState(""); const [example, setExample] = useState("");
  const [revealed, setRevealed] = useState(false); const [error, setError] = useState(""); const [message, setMessage] = useState(""); const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false);
  const profile = useMemo(() => profiles.find(p => p.languageCode === selectedCode) ?? profiles[0], [profiles, selectedCode]);
  const load = useCallback(async () => { setError(""); setLoading(true); try {
    let available = (await mobileApi.getLanguageProfiles()).data;
    if (!available.length) { const created = await mobileApi.createLanguageProfile({ languageCode: "en", languageName: "İngilizce", currentLevel: "A1", flag: "🇬🇧" }); available = [created.data]; }
    setProfiles(available); const code = available.some(p => p.languageCode === selectedCode) ? selectedCode : available[0].languageCode; setSelectedCode(code); setCards((await mobileApi.getLanguageCards(code)).data);
  } catch (e) { setError(e instanceof MobileApiError ? e.message : "Dil verileri yüklenemedi."); } finally { setLoading(false); } }, [selectedCode]);
  useEffect(() => { void load(); }, []);
  const refreshCards = async () => { if (!profile) return; setCards((await mobileApi.getLanguageCards(profile.languageCode)).data); };
  const addCard = async () => { if (!word.trim() || !meaning.trim() || !profile) { setMessage("Kelime ve anlam alanlarını doldurun."); return; } setSaving(true); setMessage(""); try { await mobileApi.createVocabularyCard({ languageCode: profile.languageCode, word: word.trim(), meaning: meaning.trim(), exampleSentence: example.trim() || undefined }); setWord(""); setMeaning(""); setExample(""); setMessage("Kelime kartı eklendi."); await refreshCards(); } catch (e) { setMessage(e instanceof MobileApiError ? e.message : "Kart eklenemedi."); } finally { setSaving(false); } };
  const review = async (card: VocabularyCardDto, result: number) => { try { await mobileApi.reviewVocabularyCard(card.id, result); await mobileApi.recordLanguageSession(card.languageCode, 1, "vocabulary-review"); setRevealed(false); await refreshCards(); } catch (e) { setMessage(e instanceof MobileApiError ? e.message : "Tekrar kaydedilemedi."); } };
  return <Screen><ModuleHeader title="Dil öğrenme" subtitle="Kelime kartları ekle, hatırlama aralıklarında tekrar et." />
    {error ? <InlineError message={error} onRetry={() => void load()} /> : loading ? <Loading /> : <>
      <View style={styles.languages}>{profiles.map(item => <Text key={item.id} onPress={() => { setSelectedCode(item.languageCode); setRevealed(false); void mobileApi.getLanguageCards(item.languageCode).then(r => setCards(r.data)).catch(() => undefined); }} style={[styles.language, item.languageCode === profile?.languageCode && styles.selectedLanguage]}>{item.flag || "🌐"} {item.languageName}</Text>)}</View>
      <Row><Panel><BodyText>{profile?.currentLevel ?? "A1"} · Seviye</BodyText><Text style={styles.stat}>{profile?.totalWords ?? cards.length}</Text><BodyText muted>kelime</BodyText></Panel><Panel><BodyText>Tekrar zamanı</BodyText><Text style={styles.stat}>{profile?.dueWordsCount ?? cards.filter(c => c.isDue).length}</Text><BodyText muted>kart</BodyText></Panel></Row>
      <Panel><SectionTitle>Yeni kelime</SectionTitle><Field label="Kelime" value={word} onChangeText={setWord} autoCapitalize="none" /><Field label="Anlamı" value={meaning} onChangeText={setMeaning} /><Field label="Örnek cümle (isteğe bağlı)" value={example} onChangeText={setExample} /><Action label={saving ? "Ekleniyor…" : "Kartı ekle"} onPress={() => void addCard()} disabled={saving} />{message ? <BodyText muted>{message}</BodyText> : null}</Panel>
      {cards.length > 0 ? <Panel><SectionTitle>Kelime tekrarı</SectionTitle><Text style={styles.flashWord}>{revealed ? cards[0].meaning : cards[0].word}</Text>{cards[0].exampleSentence && revealed ? <BodyText muted>{cards[0].exampleSentence}</BodyText> : null}{!revealed ? <Action label="Anlamı göster" onPress={() => setRevealed(true)} secondary /> : <View style={styles.ratings}>{[["Tekrar", 0], ["Zor", 2], ["İyi", 4], ["Kolay", 5]].map(([label, value]) => <Action key={String(label)} label={String(label)} onPress={() => void review(cards[0], Number(value))} secondary />)}</View>}<BodyText muted>{cards.filter(card => card.isDue).length} kart tekrara hazır</BodyText></Panel> : <Panel><BodyText muted>Henüz kelime kartı yok. İlk kelimeni ekleyerek başlayabilirsin.</BodyText></Panel>}
      <View><SectionTitle>Kelime listen</SectionTitle>{cards.slice(0, 12).map(card => <View style={styles.cardRow} key={card.id}><View style={{ flex: 1 }}><Text style={styles.cardWord}>{card.word}</Text><Text style={styles.cardMeaning}>{card.meaning}</Text></View><Text style={card.isDue ? styles.due : styles.notDue}>{card.isDue ? "Tekrar" : "Planlı"}</Text></View>)}</View>
    </>}
  </Screen>;
}
const styles = StyleSheet.create({ languages: { flexDirection: "row", flexWrap: "wrap", gap: 8 }, language: { overflow: "hidden", color: mobileTheme.colors.textSecondary, backgroundColor: mobileTheme.colors.surface, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8, fontSize: 12 }, selectedLanguage: { color: mobileTheme.colors.primary, borderColor: mobileTheme.colors.primary, borderWidth: 1 }, stat: { color: mobileTheme.colors.text, fontSize: 23, fontWeight: "700" }, flashWord: { color: mobileTheme.colors.text, fontSize: 24, fontWeight: "700", textAlign: "center", paddingVertical: 18 }, ratings: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 }, cardRow: { flexDirection: "row", alignItems: "center", minHeight: 54, borderBottomWidth: 1, borderBottomColor: mobileTheme.colors.border, gap: 10 }, cardWord: { color: mobileTheme.colors.text, fontWeight: "600", fontSize: 13 }, cardMeaning: { color: mobileTheme.colors.textMuted, fontSize: 11, marginTop: 3 }, due: { color: mobileTheme.colors.warning, fontSize: 10 }, notDue: { color: mobileTheme.colors.textMuted, fontSize: 10 } });

using PersonalHub.Modules.Exams.Domain;

namespace PersonalHub.Modules.Exams.Infrastructure.Seeding;

/// <summary>
/// Curated study-topic outline for the 2026-2027 academic year. Official guides define test areas;
/// detailed topic names are organized here from the applicable MEB curriculum.
/// </summary>
public static class ExamCurriculumCatalog
{
    public static IReadOnlyList<ExamSubject> Create()
    {
        var subjects = new List<ExamSubject>();

        Add(subjects, ExamType.Tyt, "Türkçe", "book", "Sözcükte Anlam", "Cümlede Anlam", "Paragrafta Anlam & Yapı", "Ses Bilgisi", "Yazım Kuralları & Noktalama", "Sözcükte Yapı", "İsimler ve Sıfatlar", "Zamirler, Zarflar ve Edatlar", "Fiiller ve Fiilimsiler", "Cümlenin Ögeleri", "Cümle Türleri", "Anlatım Bozuklukları", "Sözel Mantık ve Görsel Okuma");
        Add(subjects, ExamType.Tyt, "Temel Matematik", "calculator", "Temel Kavramlar & Sayılar", "Sayı Basamakları", "Bölme & EBOB-EKOK", "Rasyonel Sayılar & Basit Eşitsizlik", "Mutlak Değer & Üslü-Köklü Sayılar", "Çarpanlara Ayırma & Oran-Orantı", "Denklemler ve Eşitsizlikler", "Problemler (Sayı, Kesir, Yaş, Yüzde, Hareket)", "Kümeler & Fonksiyonlar", "Mantık", "Permütasyon ve Kombinasyon", "Olasılık", "Veri, İstatistik ve Grafikler", "Üçgenler", "Dörtgenler ve Çokgenler", "Çember ve Daire", "Analitik Geometri");
        Add(subjects, ExamType.Tyt, "Fen Bilimleri", "flask", "Fizik: Fizik Bilimine Giriş", "Fizik: Madde ve Özellikleri", "Fizik: Kuvvet & Hareket", "Fizik: İş, Güç & Enerji", "Fizik: Isı, Sıcaklık ve Genleşme", "Fizik: Elektrostatik ve Elektrik", "Fizik: Basınç ve Kaldırma Kuvveti", "Fizik: Dalgalar ve Optik", "Kimya: Kimya Bilimi ve Atom", "Kimya: Periyodik Sistem", "Kimya: Kimyasal Türler & Etkileşimler", "Kimya: Maddenin Hâlleri", "Kimya: Karışımlar ve Ayırma Yöntemleri", "Kimya: Asitler, Bazlar ve Tuzlar", "Kimya: Kimyasal Hesaplamalar", "Biyoloji: Canlıların Ortak Özellikleri", "Biyoloji: Hücre & Canlılar Dünyası", "Biyoloji: Canlıların Sınıflandırılması", "Biyoloji: Hücre Bölünmeleri ve Kalıtım", "Biyoloji: Ekosistem ve Çevre");
        Add(subjects, ExamType.Tyt, "Sosyal Bilimler", "globe", "Tarih: Tarih ve Zaman", "Tarih: İlk Çağ Uygarlıkları", "Tarih: İslamiyet Öncesi Türk Tarihi", "Tarih: İslam Tarihi ve Türk-İslam Devletleri", "Tarih: Osmanlı Tarihi", "Tarih: Millî Mücadele ve Atatürkçülük", "Coğrafya: Doğa ve İnsan", "Coğrafya: Harita Bilgisi ve Koordinatlar", "Coğrafya: İklim ve Yer Şekilleri", "Coğrafya: Nüfus ve Yerleşme", "Coğrafya: Türkiye'nin Coğrafi Özellikleri", "Felsefe: Felsefeye Giriş ve Bilgi Felsefesi", "Felsefe: Varlık, Ahlak, Din ve Siyaset Felsefesi", "Felsefe: Bilim ve Sanat Felsefesi", "Din Kültürü: İnanç, İbadet ve Ahlak", "Din Kültürü: Kur'an ve Hz. Muhammed", "Din Kültürü: Din, Kültür ve Medeniyet");

        Add(subjects, ExamType.Ayt, "Matematik", "sigma", "Fonksiyonlar & Grafikler", "Polinomlar & 2. Derece Denklemler", "İkinci Dereceden Eşitsizlikler", "Parabol", "Trigonometri", "Logaritma & Diziler", "Limit & Süreklilik", "Türev & Uygulamaları", "İntegral & Alan Hesabı", "Kümeler ve Mantık", "Permütasyon, Kombinasyon ve Binom", "Olasılık", "Karmaşık Sayılar", "Dönüşüm Geometrisi", "TYMM 11. Sınıf: İstatistiksel Araştırma Süreci", "TYMM 11. Sınıf: Geometrik Şekiller", "TYMM 11. Sınıf: Nicelikler ve Değişimler");
        Add(subjects, ExamType.Ayt, "Türk Dili ve Edebiyatı", "book-open", "Anlam Bilgisi ve Edebî Sanatlar", "Şiir Bilgisi", "Destan ve Halk Edebiyatı", "Divan Edebiyatı", "Tanzimat Edebiyatı", "Servetifünun ve Fecr-i Âti", "Millî Edebiyat", "Cumhuriyet Dönemi Türk Edebiyatı", "Roman ve Hikâye", "Tiyatro", "Öğretici Metinler", "Edebî Akımlar ve Sanatçılar");
        Add(subjects, ExamType.Ayt, "Tarih-1", "landmark", "Tarih ve Zaman", "İlk ve Orta Çağlarda Türk Dünyası", "İslam Medeniyetinin Doğuşu", "Türklerin İslamiyet'i Kabulü ve İlk Türk-İslam Devletleri", "Yerleşme ve Devletleşme Sürecinde Selçuklu Türkiyesi", "Beylikten Devlete Osmanlı", "Dünya Gücü Osmanlı", "Değişen Dünya Dengeleri Karşısında Osmanlı", "Millî Mücadele", "Atatürkçülük ve Türk İnkılabı", "İki Savaş Arası Dönemde Türkiye ve Dünya", "II. Dünya Savaşı Sonrası Türkiye ve Dünya");
        Add(subjects, ExamType.Ayt, "Coğrafya-1", "map", "Doğal Sistemler ve Yer Şekilleri", "İklim Sistemi ve Türkiye İklimi", "Nüfus ve Yerleşme", "Göç ve Şehirleşme", "Ekonomik Faaliyetler", "Türkiye'nin Ekonomik Coğrafyası", "Bölgeler ve Ülkeler", "Çevre ve Toplum");
        Add(subjects, ExamType.Ayt, "Tarih-2", "landmark", "İlk Çağ Uygarlıkları", "İslamiyet Öncesi Türk Tarihi", "İslam Tarihi ve Uygarlığı", "Türk-İslam Devletleri", "Türkiye Selçuklu Devleti ve Beylikler", "Osmanlı Kuruluş ve Yükselme", "Osmanlı Kültür ve Medeniyeti", "XVII-XVIII. Yüzyıllarda Osmanlı", "XIX. Yüzyılda Osmanlı ve Islahatlar", "XX. Yüzyıl Başlarında Osmanlı", "Millî Mücadele ve Cepheler", "Atatürk İlke ve İnkılapları", "Çağdaş Türk ve Dünya Tarihi");
        Add(subjects, ExamType.Ayt, "Coğrafya-2", "map", "Ekosistemler ve Biyoçeşitlilik", "Doğal Kaynaklar ve Çevre", "Nüfus Politikaları ve Şehirler", "Türkiye'de Ekonomi ve Bölgeler", "Küresel Ortam: Bölgeler ve Ülkeler", "Ülkeler Arası Etkileşim", "Jeopolitik Konum ve Enerji Koridorları", "Çevre Sorunları ve Sürdürülebilirlik");
        Add(subjects, ExamType.Ayt, "Fizik", "atom", "Vektörler & Bağıl Hareket", "Newton'ın Hareket Yasaları", "İş, Güç ve Enerji", "İtme ve Momentum", "Elektriksel Kuvvet ve Elektrik Alan", "Elektrik Potansiyeli ve Sığa", "Manyetizma ve Elektromanyetik İndüksiyon", "Alternatif Akım ve Transformatörler", "Düzgün Çembersel Hareket", "Basit Harmonik Hareket", "Dalga Mekaniği", "Atom Modelleri ve Modern Fizik", "Radyoaktivite", "Modern Fiziğin Teknolojideki Uygulamaları", "TYMM 11. Sınıf Ünitesi: Kuvvet ve Hareket", "TYMM 11. Sınıf Ünitesi: Elektrik ve Manyetizma", "TYMM 11. Sınıf Ünitesi: Optik");
        Add(subjects, ExamType.Ayt, "Kimya", "flask-conical", "Modern Atom Teorisi", "Gazlar", "Sıvı Çözeltiler ve Çözünürlük", "Kimyasal Tepkimelerde Enerji", "Kimyasal Tepkimelerde Hız", "Kimyasal Tepkimelerde Denge", "Asit-Baz Dengesi", "Çözünürlük Dengesi", "Kimya ve Elektrik", "Karbon Kimyasına Giriş", "Organik Bileşikler", "Enerji Kaynakları ve Bilimsel Gelişmeler", "TYMM 11. Sınıf Teması: Etkileşim", "TYMM 11. Sınıf Teması: Çeşitlilik", "TYMM 11. Sınıf Teması: Sürdürülebilirlik");
        Add(subjects, ExamType.Ayt, "Biyoloji", "dna", "Sinir Sistemi ve Duyu Organları", "Endokrin Sistem", "Destek ve Hareket Sistemi", "Sindirim ve Dolaşım Sistemleri", "Solunum ve Boşaltım Sistemleri", "Üreme Sistemi ve Embriyonik Gelişim", "Komünite ve Popülasyon Ekolojisi", "Genden Proteine", "Canlılarda Enerji Dönüşümleri", "Bitki Biyolojisi", "Canlılar ve Çevre", "TYMM 11. Sınıf Teması: Tepki", "TYMM 11. Sınıf Teması: Homeostazi");
        Add(subjects, ExamType.Ayt, "Felsefe Grubu", "brain", "Psikoloji: Davranış ve Bilişsel Süreçler", "Psikoloji: Öğrenme, Bellek ve Gelişim", "Sosyoloji: Toplum ve Kültür", "Sosyoloji: Toplumsal Yapı ve Değişme", "Mantık: Kavram ve Akıl Yürütme", "Mantık: Önermeler ve Kıyas", "Mantık: Sembolik Mantık");
        Add(subjects, ExamType.Ayt, "Din Kültürü ve Ahlak Bilgisi", "moon", "Dünya ve Ahiret", "Kur'an'a Göre Hz. Muhammed", "Kur'an'da Bazı Kavramlar", "İnançla İlgili Meseleler", "Yahudilik ve Hristiyanlık", "İslam ve Bilim", "Anadolu'da İslam", "İslam Düşüncesinde Tasavvufi Yorumlar");

        Add(subjects, ExamType.Kpss, "Türkçe", "book", "Sözcükte Anlam", "Cümlede Anlam", "Paragraf ve Anlatım", "Dil Bilgisi", "Yazım Kuralları", "Noktalama İşaretleri", "Sözel Mantık & Muhakeme");
        Add(subjects, ExamType.Kpss, "Matematik ve Geometri", "calculator", "Temel Kavramlar ve Sayılar", "Bölme ve Bölünebilme", "EBOB-EKOK", "Rasyonel Sayılar ve Eşitsizlikler", "Üslü ve Köklü Sayılar", "Oran-Orantı ve Problemler", "Kümeler ve Fonksiyonlar", "Permütasyon, Kombinasyon ve Olasılık", "Tablo ve Grafik Yorumlama", "Sayısal Mantık & Problemler", "Geometri: Açılar ve Üçgenler", "Geometri: Dörtgenler ve Çokgenler", "Geometri: Çember ve Analitik Geometri");
        Add(subjects, ExamType.Kpss, "Tarih", "landmark", "İslamiyet Öncesi Türk Tarihi", "İlk Türk-İslam Devletleri", "Türkiye Tarihi ve Anadolu Selçukluları", "Osmanlı Kuruluş ve Yükselme", "Osmanlı Kültür ve Medeniyeti", "XVII-XIX. Yüzyıl Osmanlı Tarihi", "XX. Yüzyıl Başlarında Osmanlı", "Millî Mücadele", "İnkılap Tarihi & Atatürkçülük", "Atatürk İlke ve İnkılapları", "Çağdaş Türk ve Dünya Tarihi", "Türk Kültür ve Medeniyetleri");
        Add(subjects, ExamType.Kpss, "Coğrafya", "map", "Türkiye Coğrafyası", "Türkiye'nin Coğrafi Konumu", "Türkiye'nin Yer Şekilleri", "Türkiye'nin İklimi ve Bitki Örtüsü", "Türkiye'de Su ve Toprak Kaynakları", "Türkiye'nin Nüfusu ve Yerleşmesi", "Tarım, Hayvancılık ve Ormancılık", "Madenler ve Enerji Kaynakları", "Sanayi, Ulaşım ve Ticaret", "Turizm ve Bölgeler", "Çevre ve Doğal Afetler");
        Add(subjects, ExamType.Kpss, "Vatandaşlık", "scale", "Temel Yurttaşlık & Anayasa", "Hukukun Temel Kavramları", "Devlet ve Anayasa", "Temel Hak ve Ödevler", "Yasama", "Yürütme", "Yargı", "İdare Hukuku ve Yönetim", "Uluslararası Kuruluşlar");
        Add(subjects, ExamType.Kpss, "Güncel Bilgiler", "newspaper", "Türkiye ve Dünya Gündemi", "Bilim, Kültür ve Sanat Gelişmeleri", "Ulusal ve Uluslararası Kuruluşlar");

        Add(subjects, ExamType.Lgs, "Türkçe", "book", "Sözcükte ve Cümlede Anlam", "Paragrafta Anlam & Metin Türleri", "Fiilimsiler & Cümlenin Ögeleri", "Yazım Kuralları ve Noktalama", "Sözel Mantık, Görsel Okuma ve Medya Metinleri");
        Add(subjects, ExamType.Lgs, "Matematik", "calculator", "Çarpanlar ve Katlar (EBOB-EKOK)", "Üslü İfadeler", "Kareköklü İfadeler", "Veri Analizi", "Basit Olayların Olma Olasılığı", "Cebirsel İfadeler ve Özdeşlikler", "Doğrusal Denklemler & Eğim", "Eşitsizlikler", "Üçgenler", "Eşlik ve Benzerlik", "Dönüşüm Geometrisi");
        Add(subjects, ExamType.Lgs, "Fen Bilimleri", "flask", "Mevsimler ve İklim", "DNA ve Genetik Kod", "Basınç (Katı, Sıvı, Gaz)", "Madde ve Endüstri (Periyodik Tablo)", "Basit Makineler", "Enerji Dönüşümleri & Çevre", "Elektrik Yükleri ve Elektrik Enerjisi");
        Add(subjects, ExamType.Lgs, "T.C. İnkılap Tarihi ve Atatürkçülük", "flag", "Bir Kahraman Doğuyor (Atatürk)", "Millî Uyanış & Bağımsızlık Yolunda", "Millî Bir Destan: Ya İstiklal Ya Ölüm", "Atatürkçülük ve Çağdaşlaşan Türkiye", "Demokratikleşme Çabaları", "Atatürk Dönemi Türk Dış Politikası", "Atatürk'ün Ölümü ve Sonrası");
        Add(subjects, ExamType.Lgs, "Din Kültürü ve Ahlak Bilgisi", "moon", "Kader İnancı", "Zekât ve Sadaka", "Din ve Hayat", "Hz. Muhammed'in Örnekliği", "Kur'an-ı Kerim ve Özellikleri");
        Add(subjects, ExamType.Lgs, "İngilizce", "globe", "Friendship", "Teen Life", "In the Kitchen", "On the Phone", "The Internet", "Adventures", "Tourism", "Chores", "Science", "Natural Forces");

        return subjects;
    }

    private static void Add(List<ExamSubject> subjects, ExamType examType, string name, string icon, params string[] topicNames)
    {
        var subject = ExamSubject.Create(ExamSubjectId.New(), examType, name, icon);
        foreach (var (topicName, index) in topicNames.Select((topicName, index) => (topicName, index)))
        {
            subject.AddTopic(ExamTopicId.New(), topicName, index + 1);
        }

        subjects.Add(subject);
    }
}

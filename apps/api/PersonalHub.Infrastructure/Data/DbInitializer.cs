using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Data;

public static class DbInitializer
{
    public static async Task InitializeAsync(PersonalHubDbContext context)
    {
        // Veritabanı tablolarını otomatik oluştur (EnsureCreated)
        await context.Database.EnsureCreatedAsync();

        // Temiz Başlangıç: Başlangıç tohum verileri devre dışı bırakıldı.
        // Kullanıcı kendi derslerini, konularını, kitaplarını ve hedeflerini sıfırdan ekleyecek.
    }

    private static List<ExamSubject> GetExamSeeds()
    {
        return new List<ExamSubject>
        {
            // TYT
            new() {
                Id = "tyt_mat",
                ExamType = ExamType.Tyt,
                Name = "Temel Matematik",
                Icon = "calculator",
                Topics = new()
                {
                    new() { Id = "mat_temel", Name = "Temel Kavramlar & Sayılar", Order = 1 },
                    new() { Id = "mat_bolme", Name = "Bölme & EBOB-EKOK", Order = 2 },
                    new() { Id = "mat_rasyonel", Name = "Rasyonel Sayılar & Basit Eşitsizlik", Order = 3 },
                    new() { Id = "mat_mutlak", Name = "Mutlak Değer & Üslü-Köklü Sayılar", Order = 4 },
                    new() { Id = "mat_carpan", Name = "Çarpanlara Ayırma & Oran-Orantı", Order = 5 },
                    new() { Id = "mat_problem", Name = "Problemler (Sayı, Kesir, Yaş, Yüzde, Hareket)", Order = 6 },
                    new() { Id = "mat_kume", Name = "Kümeler & Fonksiyonlar", Order = 7 }
                }
            },
            new() {
                Id = "tyt_turkce",
                ExamType = ExamType.Tyt,
                Name = "Türkçe",
                Icon = "book",
                Topics = new()
                {
                    new() { Id = "tur_sozcuk", Name = "Sözcükte Anlam", Order = 1 },
                    new() { Id = "tur_cumle", Name = "Cümlede Anlam", Order = 2 },
                    new() { Id = "tur_paragraf", Name = "Paragrafta Anlam & Yapı", Order = 3 },
                    new() { Id = "tur_dilbilgisi", Name = "Dil Bilgisi (Sözcük Türleri & Cümle Ögeleri)", Order = 4 },
                    new() { Id = "tur_yazim", Name = "Yazım Kuralları & Noktalama", Order = 5 }
                }
            },
            new() {
                Id = "tyt_fen",
                ExamType = ExamType.Tyt,
                Name = "Fen Bilimleri",
                Icon = "flask",
                Topics = new()
                {
                    new() { Id = "fen_kuvvet", Name = "Fizik: Kuvvet & Hareket", Order = 1 },
                    new() { Id = "fen_is", Name = "Fizik: İş, Güç & Enerji", Order = 2 },
                    new() { Id = "fen_kimya", Name = "Kimya: Kimyasal Türler & Etkileşimler", Order = 3 },
                    new() { Id = "fen_biyo", Name = "Biyoloji: Hücre & Canlılar Dünyası", Order = 4 }
                }
            },
            // AYT
            new() {
                Id = "ayt_mat",
                ExamType = ExamType.Ayt,
                Name = "İleri Matematik",
                Icon = "sigma",
                Topics = new()
                {
                    new() { Id = "ayt_fonk", Name = "Fonksiyonlar & Grafikler", Order = 1 },
                    new() { Id = "ayt_polinom", Name = "Polinomlar & 2. Derece Denklemler", Order = 2 },
                    new() { Id = "ayt_trigo", Name = "Trigonometri", Order = 3 },
                    new() { Id = "ayt_log", Name = "Logaritma & Diziler", Order = 4 },
                    new() { Id = "ayt_limit", Name = "Limit & Süreklilik", Order = 5 },
                    new() { Id = "ayt_turev", Name = "Türev & Uygulamaları", Order = 6 },
                    new() { Id = "ayt_integral", Name = "İntegral & Alan Hesabı", Order = 7 }
                }
            },
            new() {
                Id = "ayt_fizik",
                ExamType = ExamType.Ayt,
                Name = "Fizik",
                Icon = "atom",
                Topics = new()
                {
                    new() { Id = "ayt_vektor", Name = "Vektörler & Bağıl Hareket", Order = 1 },
                    new() { Id = "ayt_newton", Name = "Newton'ın Hareket Yasaları", Order = 2 },
                    new() { Id = "ayt_elektrik", Name = "Elektrik & Manyetizma", Order = 3 }
                }
            },
            // KPSS
            new() {
                Id = "kpss_gy",
                ExamType = ExamType.Kpss,
                Name = "Genel Yetenek",
                Icon = "brain",
                Topics = new()
                {
                    new() { Id = "kpss_sozel", Name = "Sözel Mantık & Muhakeme", Order = 1 },
                    new() { Id = "kpss_sayisal", Name = "Sayısal Mantık & Problemler", Order = 2 }
                }
            },
            new() {
                Id = "kpss_gk",
                ExamType = ExamType.Kpss,
                Name = "Genel Kültür",
                Icon = "globe",
                Topics = new()
                {
                    new() { Id = "kpss_tarih", Name = "İnkılap Tarihi & Atatürkçülük", Order = 1 },
                    new() { Id = "kpss_cografya", Name = "Türkiye Coğrafyası", Order = 2 },
                    new() { Id = "kpss_vatandaslik", Name = "Temel Yurttaşlık & Anayasa", Order = 3 }
                }
            },
            // LGS
            new() {
                Id = "lgs_turkce",
                ExamType = ExamType.Lgs,
                Name = "Türkçe",
                Icon = "book",
                Topics = new()
                {
                    new() { Id = "lgs_turkce_sozcuk", Name = "Sözcükte ve Cümlede Anlam", Order = 1 },
                    new() { Id = "lgs_turkce_paragraf", Name = "Paragrafta Anlam & Metin Türleri", Order = 2 },
                    new() { Id = "lgs_turkce_fiilimsi", Name = "Fiilimsiler & Cümlenin Ögeleri", Order = 3 },
                    new() { Id = "lgs_turkce_yazim", Name = "Yazım Kuralları ve Noktalama", Order = 4 }
                }
            },
            new() {
                Id = "lgs_mat",
                ExamType = ExamType.Lgs,
                Name = "Matematik",
                Icon = "calculator",
                Topics = new()
                {
                    new() { Id = "lgs_mat_carpanlar", Name = "Çarpanlar ve Katlar (EBOB-EKOK)", Order = 1 },
                    new() { Id = "lgs_mat_uslu", Name = "Üslü İfadeler", Order = 2 },
                    new() { Id = "lgs_mat_karekok", Name = "Kareköklü İfadeler", Order = 3 },
                    new() { Id = "lgs_mat_olasilik", Name = "Basit Olayların Olma Olasılığı", Order = 4 },
                    new() { Id = "lgs_mat_cebir", Name = "Cebirsel İfadeler ve Özdeşlikler", Order = 5 },
                    new() { Id = "lgs_mat_geometri", Name = "Doğrusal Denklemler & Eğim", Order = 6 }
                }
            },
            new() {
                Id = "lgs_fen",
                ExamType = ExamType.Lgs,
                Name = "Fen Bilimleri",
                Icon = "flask",
                Topics = new()
                {
                    new() { Id = "lgs_fen_mevsimler", Name = "Mevsimler ve İklim", Order = 1 },
                    new() { Id = "lgs_fen_dna", Name = "DNA ve Genetik Kod", Order = 2 },
                    new() { Id = "lgs_fen_basinc", Name = "Basınç (Katı, Sıvı, Gaz)", Order = 3 },
                    new() { Id = "lgs_fen_madde", Name = "Madde ve Endüstri (Periyodik Tablo)", Order = 4 },
                    new() { Id = "lgs_fen_enerji", Name = "Enerji Dönüşümleri & Çevre", Order = 5 }
                }
            },
            new() {
                Id = "lgs_inkilap",
                ExamType = ExamType.Lgs,
                Name = "T.C. İnkılap Tarihi",
                Icon = "flag",
                Topics = new()
                {
                    new() { Id = "lgs_ink_kahraman", Name = "Bir Kahraman Doğuyor (Atatürk)", Order = 1 },
                    new() { Id = "lgs_ink_milli", Name = "Milli Uyanış & Bağımsızlık Yolunda", Order = 2 },
                    new() { Id = "lgs_ink_destan", Name = "Milli Bir Destan: Ya İstiklal Ya Ölüm", Order = 3 }
                }
            },
            new() {
                Id = "lgs_din",
                ExamType = ExamType.Lgs,
                Name = "Din Kültürü ve Ahlak Bilgisi",
                Icon = "moon",
                Topics = new()
                {
                    new() { Id = "lgs_din_kader", Name = "Kader İnancı", Order = 1 },
                    new() { Id = "lgs_din_zekat", Name = "Zekât ve Sadaka", Order = 2 },
                    new() { Id = "lgs_din_ahlak", Name = "Din ve Hayat", Order = 3 }
                }
            },
            new() {
                Id = "lgs_ingilizce",
                ExamType = ExamType.Lgs,
                Name = "İngilizce",
                Icon = "globe",
                Topics = new()
                {
                    new() { Id = "lgs_ing_friendship", Name = "Friendship & Teen Life", Order = 1 },
                    new() { Id = "lgs_ing_kitchen", Name = "In the Kitchen & On the Phone", Order = 2 },
                    new() { Id = "lgs_ing_internet", Name = "The Internet & Adventures", Order = 3 }
                }
            }
        };
    }

    private static List<IslamCategory> GetIslamSeeds()
    {
        return new List<IslamCategory>
        {
            new() {
                Id = "quran",
                Name = "Kur'an & Tefsir",
                Icon = "book-open",
                Color = "#10b981",
                Topics = new()
                {
                    new() { Id = "quran_tecvid", CategoryId = "quran", Title = "Tecvid Kuralları & Mahreç", Description = "Harflerin çıkış yerleri, med kuralları ve ihfa-izhar uygulamaları", Order = 1 },
                    new() { Id = "quran_sureler", CategoryId = "quran", Title = "Kısa Sûreler Tefsiri", Description = "Fatiha'dan Nas'a kısa sûrelerin nüzul sebebi ve kelime anlamları", Order = 2 },
                    new() { Id = "quran_usul", CategoryId = "quran", Title = "Tefsir Usûlü Giriş", Description = "Mekkî-Medenî âyetler, nâsih-mensûh kavramları", Order = 3 }
                }
            },
            new() {
                Id = "hadith",
                Name = "Hadis & Sünnet",
                Icon = "scroll",
                Color = "#f59e0b",
                Topics = new()
                {
                    new() { Id = "hadith_kirk", CategoryId = "hadith", Title = "İmam Nevevî 40 Hadis", Description = "İslam dininin temel direği olan 40 veciz hadis şerhi", Order = 1 },
                    new() { Id = "hadith_usul", CategoryId = "hadith", Title = "Hadis Usûlü & Terimleri", Description = "Sahih, hasen, zayıf hadis kriterleri ve râvi silsilesi", Order = 2 }
                }
            },
            new() {
                Id = "fiqh",
                Name = "Fıkıh & İlmihal",
                Icon = "scale",
                Color = "#6366f1",
                Topics = new()
                {
                    new() { Id = "fiqh_taharet", CategoryId = "fiqh", Title = "Taharet (Temizlik) Fıkhı", Description = "Abdest, gusül, teyemmüm ve necasetten taharet hükümleri", Order = 1 },
                    new() { Id = "fiqh_namaz", CategoryId = "fiqh", Title = "Namaz Fıkhı & Şartları", Description = "Namazın farzları, vacipleri, sehiv secdesi ve kaza namazları", Order = 2 },
                    new() { Id = "fiqh_muamelat", CategoryId = "fiqh", Title = "Muamelat & Günlük Hayat", Description = "Helal kazanç, faiz, ticaret ahlakı ve borç ilişkileri", Order = 3 }
                }
            },
            new() {
                Id = "aqidah",
                Name = "Akaid & Kelam",
                Icon = "shield",
                Color = "#ec4899",
                Topics = new()
                {
                    new() { Id = "aqidah_iman", CategoryId = "aqidah", Title = "İmanın 6 Esası Mütalaası", Description = "Allah'a, meleklere, kitaplara, peygamberlere, ahirete, kadere iman", Order = 1 },
                    new() { Id = "aqidah_esma", CategoryId = "aqidah", Title = "Esmâü'l-Hüsnâ Tefekkürü", Description = "Yüce Allah'ın 99 isminin hayatımıza yansımaları", Order = 2 }
                }
            },
            new() {
                Id = "sirah",
                Name = "Siyer & İslam Tarihi",
                Icon = "compass",
                Color = "#14b8a6",
                Topics = new()
                {
                    new() { Id = "sirah_mekke", CategoryId = "sirah", Title = "Mekke Dönemi & İlk Davet", Description = "Hira mağarası, ilk Müslümanlar, ambargo ve hicret", Order = 1 },
                    new() { Id = "sirah_medine", CategoryId = "sirah", Title = "Medine Dönemi & Medeniyet", Description = "Mescid-i Nebevî inşası, Muahat (kardeşlik), gazveler ve Veda Haccı", Order = 2 }
                }
            },
            new() {
                Id = "ahlak",
                Name = "Tasavvuf & Ahlak",
                Icon = "heart",
                Color = "#8b5cf6",
                Topics = new()
                {
                    new() { Id = "ahlak_kalp", CategoryId = "ahlak", Title = "Kalp Amelleri (İhlas, Sabır, Şükür)", Description = "Riyadan arınma, tevekkül ve rıza makamı", Order = 1 },
                    new() { Id = "ahlak_nefs", CategoryId = "ahlak", Title = "Nefis Terbiyesi & Dil Afetleri", Description = "Gıybet, yalan, suizan ve hasetten korunma", Order = 2 }
                }
            }
        };
    }

    private static List<TechPhase> GetTechSeeds()
    {
        return new List<TechPhase>
        {
            new() {
                Id = "phase_01",
                PhaseNumber = "01",
                Title = "Yazılım Temelleri & Python",
                Subtitle = "Sözdizimi, veri yapıları ve algoritmik düşünce",
                Order = 1,
                Topics = new()
                {
                    new() { Id = "py_core", PhaseId = "phase_01", Title = "Python Temelleri & Fonksiyonel Programlama", Tag = "dev", Status = TechTopicStatus.Completed, Order = 1 },
                    new() { Id = "py_oop", PhaseId = "phase_01", Title = "Nesne Yönelimli Programlama (OOP) & SOLID", Tag = "dev", Status = TechTopicStatus.Completed, Order = 2 },
                    new() { Id = "py_dsa", PhaseId = "phase_01", Title = "Veri Yapıları & Algoritmik Düşünce (Big-O)", Tag = "dev", Status = TechTopicStatus.Learning, Order = 3 },
                    new() { Id = "git_core", PhaseId = "phase_01", Title = "Git, GitHub & Versiyon Kontrol İş Akışları", Tag = "dev", Status = TechTopicStatus.Completed, Order = 4 }
                }
            },
            new() {
                Id = "phase_02",
                PhaseNumber = "02",
                Title = "YZ için Matematik & İstatistik",
                Subtitle = "Lineer cebir, kalkülüs ve olasılık teorisi",
                Order = 2,
                Topics = new()
                {
                    new() { Id = "math_linear", PhaseId = "phase_02", Title = "Lineer Cebir: Vektörler, Matrisler, Özdeğerler", Tag = "math", Status = TechTopicStatus.Learning, Order = 1 },
                    new() { Id = "math_calc", PhaseId = "phase_02", Title = "Çok Değişkenli Kalkülüs & Gradyan İnişi", Tag = "math", Status = TechTopicStatus.Planned, Order = 2 },
                    new() { Id = "math_prob", PhaseId = "phase_02", Title = "Olasılık Dağılımları & Bayes İstatistiği", Tag = "math", Status = TechTopicStatus.Planned, Order = 3 }
                }
            },
            new() {
                Id = "phase_03",
                PhaseNumber = "03",
                Title = "Veri Analizi & Makine Öğrenmesi",
                Subtitle = "NumPy'dan Scikit-Learn modellerine",
                Order = 3,
                Topics = new()
                {
                    new() { Id = "data_stack", PhaseId = "phase_03", Title = "NumPy, Pandas & Matplotlib/Seaborn ile EDA", Tag = "ai", Status = TechTopicStatus.Learning, Order = 1 },
                    new() { Id = "ml_reg", PhaseId = "phase_03", Title = "Denetimli Öğrenme: Regresyon & Sınıflandırma", Tag = "ai", Status = TechTopicStatus.Planned, Order = 2 },
                    new() { Id = "ml_cluster", PhaseId = "phase_03", Title = "Denetimsiz Öğrenme & Boyut İndirgeme (PCA)", Tag = "ai", Status = TechTopicStatus.Planned, Order = 3 }
                }
            },
            new() {
                Id = "phase_04",
                PhaseNumber = "04",
                Title = "Derin Öğrenme & PyTorch",
                Subtitle = "Yapay sinir ağları, CNN, RNN ve Transformers",
                Order = 4,
                Topics = new()
                {
                    new() { Id = "dl_ann", PhaseId = "phase_04", Title = "Yapay Sinir Ağları Mimarisi & Backpropagation", Tag = "ai", Status = TechTopicStatus.Planned, Order = 1 },
                    new() { Id = "dl_pytorch", PhaseId = "phase_04", Title = "PyTorch ile Uçtan Uca Model Eğitimi", Tag = "ai", Status = TechTopicStatus.Planned, Order = 2 },
                    new() { Id = "dl_transformers", PhaseId = "phase_04", Title = "Attention Mekanizması & Transformer Mimarisi", Tag = "ai", Status = TechTopicStatus.Planned, Order = 3 }
                }
            },
            new() {
                Id = "phase_05",
                PhaseNumber = "05",
                Title = "Büyük Dil Modelleri (LLM) & Üretken YZ",
                Subtitle = "LangChain, RAG ve model ince ayarı (Fine-Tuning)",
                Order = 5,
                Topics = new()
                {
                    new() { Id = "llm_rag", PhaseId = "phase_05", Title = "RAG Mimarisi & Vektör Veritabanları (Chroma, Qdrant)", Tag = "ai", Status = TechTopicStatus.Planned, Order = 1 },
                    new() { Id = "llm_langchain", PhaseId = "phase_05", Title = "LangChain & LlamaIndex ile Otonom Ajanlar", Tag = "ai", Status = TechTopicStatus.Planned, Order = 2 },
                    new() { Id = "llm_finetune", PhaseId = "phase_05", Title = "LoRA/QLoRA ile Açık Kaynak LLM Fine-Tuning", Tag = "ai", Status = TechTopicStatus.Planned, Order = 3 }
                }
            },
            new() {
                Id = "phase_06",
                PhaseNumber = "06",
                Title = "MLOps & Üretim Dağıtımı",
                Subtitle = "Docker, FastAPI, model izleme ve bulut yayını",
                Order = 6,
                Topics = new()
                {
                    new() { Id = "ops_api", PhaseId = "phase_06", Title = "FastAPI / ASP.NET ile YZ API Servisi Geliştirme", Tag = "dev", Status = TechTopicStatus.Planned, Order = 1 },
                    new() { Id = "ops_docker", PhaseId = "phase_06", Title = "Docker & Konteynerizasyon Temelleri", Tag = "dev", Status = TechTopicStatus.Planned, Order = 2 },
                    new() { Id = "ops_cicd", PhaseId = "phase_06", Title = "GitHub Actions ile CI/CD Pipeline & Model İzleme", Tag = "dev", Status = TechTopicStatus.Planned, Order = 3 }
                }
            }
        };
    }

    private static List<LanguageProfile> GetLanguageSeeds()
    {
        return new List<LanguageProfile>
        {
            new() {
                UserId = "demo_user",
                LanguageCode = "en",
                LanguageName = "İngilizce",
                Flag = "🇬🇧",
                CurrentLevel = "B2",
                ListeningScore = 65,
                ReadingScore = 75,
                WritingScore = 55,
                SpeakingScore = 48
            },
            new() {
                UserId = "demo_user",
                LanguageCode = "ar",
                LanguageName = "Arapça",
                Flag = "🇸🇦",
                CurrentLevel = "A2",
                ListeningScore = 30,
                ReadingScore = 45,
                WritingScore = 25,
                SpeakingScore = 20
            }
        };
    }

    private static List<VocabularyCard> GetVocabularySeeds()
    {
        return new List<VocabularyCard>
        {
            new() { UserId = "demo_user", LanguageCode = "en", Word = "Resilient", Meaning = "Zorluklara karşı dirençli, kendini çabuk toparlayan", ExampleSentence = "He remained resilient despite facing numerous setbacks in his research.", EasinessFactor = 2.6, IntervalDays = 4, Repetitions = 2, NextReviewAt = DateTime.UtcNow.AddDays(2) },
            new() { UserId = "demo_user", LanguageCode = "en", Word = "Comprehensive", Meaning = "Kapsamlı, etraflı", ExampleSentence = "The report offers a comprehensive analysis of the current market trends.", EasinessFactor = 2.5, IntervalDays = 1, Repetitions = 1, NextReviewAt = DateTime.UtcNow.AddDays(1) },
            new() { UserId = "demo_user", LanguageCode = "en", Word = "Ubiquitous", Meaning = "Her yerde birden bulunan, yaygın", ExampleSentence = "Smartphones have become ubiquitous in modern society.", EasinessFactor = 2.4, IntervalDays = 1, Repetitions = 0, NextReviewAt = DateTime.UtcNow },
            new() { UserId = "demo_user", LanguageCode = "ar", Word = "كِتَابٌ (Kitab)", Meaning = "Kitap, yazılmış şey", ExampleSentence = "هَذَا كِتَابٌ مُفِيدٌ جِدًّا (Bu çok faydalı bir kitaptır).", EasinessFactor = 2.5, IntervalDays = 1, Repetitions = 0, NextReviewAt = DateTime.UtcNow }
        };
    }

    private static List<Book> GetBookSeeds()
    {
        return new List<Book>
        {
            new() {
                UserId = "demo_user",
                Title = "Atomik Alışkanlıklar",
                Author = "James Clear",
                Category = "Kişisel Gelişim",
                TotalPages = 320,
                CurrentPage = 180,
                Status = BookStatus.Reading,
                Rating = 5,
                Summary = "Küçük değişikliklerin birikerek devasa sonuçlar doğurması üzerine temel başvuru eseri."
            },
            new() {
                UserId = "demo_user",
                Title = "Clean Code (Temiz Kod)",
                Author = "Robert C. Martin",
                Category = "Yazılım Mühendisliği",
                TotalPages = 464,
                CurrentPage = 120,
                Status = BookStatus.Reading,
                Rating = 5,
                Summary = "Çevik yazılım geliştirme için okunabilir, sürdürülebilir kod yazma prensipleri."
            },
            new() {
                UserId = "demo_user",
                Title = "Derin Çalışma (Deep Work)",
                Author = "Cal Newport",
                Category = "Verimlilik",
                TotalPages = 280,
                CurrentPage = 280,
                Status = BookStatus.Done,
                Rating = 5,
                Summary = "Bölünmüş bir dünyada odaklanmış başarının kuralları."
            }
        };
    }

    private static List<SportSession> GetSportSeeds()
    {
        var now = DateTime.UtcNow;
        return new List<SportSession>
        {
            new() { UserId = "demo_user", Branch = "Koşu", DurationMinutes = 35, DistanceKm = 5.2, CaloriesBurned = 320, Notes = "Sahil şeridi tempolu koşu", SessionDate = now.AddDays(-1) },
            new() { UserId = "demo_user", Branch = "Fitness", DurationMinutes = 55, CaloriesBurned = 410, Notes = "Göğüs & Triceps ağırlık antrenmanı", SessionDate = now.AddDays(-3) },
            new() { UserId = "demo_user", Branch = "Yüzme", DurationMinutes = 45, DistanceKm = 1.5, CaloriesBurned = 380, Notes = "Serbest stil dayanıklılık", SessionDate = now.AddDays(-5) }
        };
    }

    private static List<PersonalRecord> GetRecordSeeds()
    {
        return new List<PersonalRecord>
        {
            new() { UserId = "demo_user", Branch = "Koşu", Title = "En Uzun Koşu", Value = 10.5, Unit = "km", AchievedAt = DateTime.UtcNow.AddDays(-14) },
            new() { UserId = "demo_user", Branch = "Fitness", Title = "En Yüksek Bench Press", Value = 85, Unit = "kg", AchievedAt = DateTime.UtcNow.AddDays(-7) },
            new() { UserId = "demo_user", Branch = "Yüzme", Title = "Tek Seans En Uzun Mesafe", Value = 2.0, Unit = "km", AchievedAt = DateTime.UtcNow.AddDays(-20) }
        };
    }

    private static List<StudySession> GetSessionSeeds()
    {
        var now = DateTime.UtcNow;
        return new List<StudySession>
        {
            // Bugün
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "mat_temel", SubjectName = "Matematik: Temel Kavramlar", DurationMinutes = 45, CorrectCount = 28, IncorrectCount = 4, TotalCount = 32, CreatedAt = now.AddHours(-2) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Tech, SubjectId = "py_dsa", SubjectName = "Veri Yapıları & Algoritmik Düşünce", DurationMinutes = 60, CreatedAt = now.AddHours(-4) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Library, SubjectId = "book_atomic", SubjectName = "Atomik Alışkanlıklar", DurationMinutes = 30, Notes = "Alışkanlık döngüsü ve ipucu sistemi", CreatedAt = now.AddHours(-7) },

            // Dün
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "tur_paragraf", SubjectName = "Türkçe: Paragrafta Anlam", DurationMinutes = 40, CorrectCount = 24, IncorrectCount = 4, TotalCount = 28, CreatedAt = now.AddDays(-1).AddHours(2) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Sports, SubjectId = "Koşu", SubjectName = "Koşu Seansı", DurationMinutes = 35, Notes = "5 km tempolu koşu", CreatedAt = now.AddDays(-1).AddHours(4) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Islam, SubjectId = "quran_tecvid", SubjectName = "Tecvid Kuralları & Mahreç", DurationMinutes = 25, CreatedAt = now.AddDays(-1).AddHours(6) },

            // 2 gün önce
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "mat_bolme", SubjectName = "Matematik: Bölme & EBOB-EKOK", DurationMinutes = 50, CorrectCount = 22, IncorrectCount = 6, TotalCount = 28, CreatedAt = now.AddDays(-2) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Language, SubjectId = "en", SubjectName = "EN - flashcards", DurationMinutes = 20, CreatedAt = now.AddDays(-2).AddHours(3) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Tech, SubjectId = "math_linear", SubjectName = "Lineer Cebir: Vektörler & Matrisler", DurationMinutes = 75, CreatedAt = now.AddDays(-2).AddHours(5) },

            // 3 gün önce
            new() { UserId = "demo_user", ModuleType = ModuleType.Library, SubjectId = "book_clean", SubjectName = "Clean Code", DurationMinutes = 45, CreatedAt = now.AddDays(-3) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Sports, SubjectId = "Fitness", SubjectName = "Fitness Seansı", DurationMinutes = 55, CreatedAt = now.AddDays(-3).AddHours(2) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "fen_kuvvet", SubjectName = "Fen: Fizik Kuvvet & Hareket", DurationMinutes = 40, CorrectCount = 18, IncorrectCount = 6, TotalCount = 24, CreatedAt = now.AddDays(-3).AddHours(4) },

            // 4 gün önce
            new() { UserId = "demo_user", ModuleType = ModuleType.Islam, SubjectId = "fiqh_namaz", SubjectName = "Namaz Fıkhı & Şartları", DurationMinutes = 30, CreatedAt = now.AddDays(-4) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Tech, SubjectId = "data_stack", SubjectName = "NumPy & Pandas ile EDA", DurationMinutes = 90, CreatedAt = now.AddDays(-4).AddHours(3) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Language, SubjectId = "en", SubjectName = "EN - listening", DurationMinutes = 25, CreatedAt = now.AddDays(-4).AddHours(5) },

            // 5 gün önce
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "mat_problem", SubjectName = "Matematik: Problemler", DurationMinutes = 60, CorrectCount = 19, IncorrectCount = 5, TotalCount = 24, CreatedAt = now.AddDays(-5) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Library, SubjectId = "book_deep", SubjectName = "Deep Work", DurationMinutes = 40, CreatedAt = now.AddDays(-5).AddHours(2) },

            // 6 gün önce
            new() { UserId = "demo_user", ModuleType = ModuleType.Sports, SubjectId = "Yüzme", SubjectName = "Yüzme Seansı", DurationMinutes = 45, CreatedAt = now.AddDays(-6) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "ayt_trigo", SubjectName = "Trigonometri", DurationMinutes = 55, CorrectCount = 20, IncorrectCount = 4, TotalCount = 24, CreatedAt = now.AddDays(-6).AddHours(3) },

            // 10 gün önce
            new() { UserId = "demo_user", ModuleType = ModuleType.Tech, SubjectId = "py_core", SubjectName = "Python Temelleri", DurationMinutes = 120, CreatedAt = now.AddDays(-10) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "ayt_fonk", SubjectName = "Fonksiyonlar & Grafikler", DurationMinutes = 45, CorrectCount = 16, IncorrectCount = 4, TotalCount = 20, CreatedAt = now.AddDays(-10).AddHours(2) }
        };
    }

    private static List<Goal> GetGoalSeeds()
    {
        return new List<Goal>
        {
            new() { UserId = "demo_user", ModuleKey = "exam", ModuleName = "Sınav Hazırlık", Title = "Haftalık Soru Çözümü & Konu Tekrarı", PeriodType = "weekly", TargetMinutes = 300 },
            new() { UserId = "demo_user", ModuleKey = "tech", ModuleName = "Yazılım & YZ", Title = "Haftalık Kodlama & Matematik Mütalaası", PeriodType = "weekly", TargetMinutes = 360 },
            new() { UserId = "demo_user", ModuleKey = "library", ModuleName = "Kitap Rafı", Title = "Aylık Kitap Okuma Hedefi", PeriodType = "monthly", TargetMinutes = 600 },
            new() { UserId = "demo_user", ModuleKey = "sports", ModuleName = "Spor Takibi", Title = "Haftalık Kardiyo ve Kuvvet", PeriodType = "weekly", TargetMinutes = 180 }
        };
    }
}

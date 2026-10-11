using System.Collections.Concurrent;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Infrastructure.Repositories;

public class InMemoryExamRepository : IExamRepository
{
    private readonly ConcurrentDictionary<string, ExamSubject> _subjects = new();

    public InMemoryExamRepository()
    {
        SeedCurriculum();
    }

    public Task<IEnumerable<ExamSubject>> GetCurriculumAsync(ExamType examType, CancellationToken cancellationToken = default)
    {
        var result = _subjects.Values.Where(s => s.ExamType == examType).OrderBy(s => s.Name).AsEnumerable();
        return Task.FromResult(result);
    }

    public Task<ExamSubject?> GetSubjectByIdAsync(string subjectId, CancellationToken cancellationToken = default)
    {
        _subjects.TryGetValue(subjectId, out var subject);
        return Task.FromResult(subject);
    }

    public Task AddSubjectAsync(ExamSubject subject, CancellationToken cancellationToken = default)
    {
        _subjects[subject.Id] = subject;
        return Task.CompletedTask;
    }

    public Task UpdateSubjectAsync(ExamSubject subject, CancellationToken cancellationToken = default)
    {
        _subjects[subject.Id] = subject;
        return Task.CompletedTask;
    }

    public Task DeleteSubjectAsync(string subjectId, CancellationToken cancellationToken = default)
    {
        _subjects.TryRemove(subjectId, out _);
        return Task.CompletedTask;
    }

    public Task AddTopicAsync(string subjectId, ExamTopic topic, CancellationToken cancellationToken = default)
    {
        if (_subjects.TryGetValue(subjectId, out var subject))
        {
            subject.Topics.Add(topic);
        }
        return Task.CompletedTask;
    }

    public Task UpdateTopicAsync(string subjectId, ExamTopic topic, CancellationToken cancellationToken = default)
    {
        if (_subjects.TryGetValue(subjectId, out var subject))
        {
            var idx = subject.Topics.FindIndex(t => t.Id == topic.Id);
            if (idx >= 0)
            {
                subject.Topics[idx] = topic;
            }
        }
        return Task.CompletedTask;
    }

    public Task DeleteTopicAsync(string subjectId, string topicId, CancellationToken cancellationToken = default)
    {
        if (_subjects.TryGetValue(subjectId, out var subject))
        {
            subject.Topics.RemoveAll(t => t.Id == topicId);
        }
        return Task.CompletedTask;
    }

    private void SeedCurriculum()
    {
        var seeds = new List<ExamSubject>
        {
            new() {
                Id = "tyt_mat",
                ExamType = ExamType.Tyt,
                Name = "Matematik",
                Icon = "calculator",
                Topics = new()
                {
                    new() { Id = "mat_temel", Name = "Temel Kavramlar & Sayılar", Order = 1 },
                    new() { Id = "mat_bolme", Name = "Bölme & EBOB-EKOK", Order = 2 },
                    new() { Id = "mat_rasyonel", Name = "Rasyonel Sayılar", Order = 3 },
                    new() { Id = "mat_denklem", Name = "Birinci Dereceden Denklemler", Order = 4 },
                    new() { Id = "mat_problem", Name = "Sayı & Kesir Problemleri", Order = 5 },
                    new() { Id = "mat_hiz", Name = "Hız & Hareket Problemleri", Order = 6 },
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
                    new() { Id = "tur_paragraf", Name = "Paragrafta Anlam & Ana Fikir", Order = 3 },
                    new() { Id = "tur_dilbilgisi", Name = "Dil Bilgisi Temelleri", Order = 4 },
                    new() { Id = "tur_noktalama", Name = "Yazım Kuralları & Noktalama", Order = 5 }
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
                    new() { Id = "fen_isi", Name = "Fizik: Isı & Sıcaklık", Order = 2 },
                    new() { Id = "fen_madde", Name = "Kimya: Maddenin Halleri", Order = 3 },
                    new() { Id = "fen_hucre", Name = "Biyoloji: Hücre & Organeller", Order = 4 }
                }
            },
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

        foreach (var s in seeds)
        {
            _subjects[s.Id] = s;
        }
    }
}

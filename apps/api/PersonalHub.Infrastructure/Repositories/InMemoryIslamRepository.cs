using System.Collections.Concurrent;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Infrastructure.Repositories;

public class InMemoryIslamRepository : IIslamRepository
{
    private readonly List<IslamCategory> _categories = new();
    private readonly ConcurrentDictionary<Guid, IslamStudyNote> _notes = new();

    public InMemoryIslamRepository()
    {
        // 6 Temel İslami İlim Kategorisi & Konuları
        _categories.Add(new IslamCategory
        {
            Id = "quran",
            Name = "Kuran-ı Kerim & Tefsir",
            Icon = "book-open",
            Color = "#10b981",
            Topics = new()
            {
                new() { Id = "quran_tecvid", CategoryId = "quran", Title = "Tecvid Kuralları & Mahreç", Order = 1 },
                new() { Id = "quran_ezber", CategoryId = "quran", Title = "Kısa Sureler Ezber (Nebe - Nâs)", Order = 2 },
                new() { Id = "quran_meal", CategoryId = "quran", Title = "Kuran Meali Okumaları", Order = 3 },
                new() { Id = "quran_tefsir", CategoryId = "quran", Title = "Temel Tefsir Usulü & Sure Tahlilleri", Order = 4 }
            }
        });

        _categories.Add(new IslamCategory
        {
            Id = "fiqh",
            Name = "Fıkıh & İlmihal",
            Icon = "scale",
            Color = "#6366f1",
            Topics = new()
            {
                new() { Id = "fiqh_taharet", CategoryId = "fiqh", Title = "Taharet (Temizlik) & Abdest Hükümleri", Order = 1 },
                new() { Id = "fiqh_namaz", CategoryId = "fiqh", Title = "Namazın Şartları, Vacipleri & Ta'dil-i Erkan", Order = 2 },
                new() { Id = "fiqh_oruc_zekat", CategoryId = "fiqh", Title = "Oruç, Zekat & Sadaka Hükümleri", Order = 3 },
                new() { Id = "fiqh_muamelat", CategoryId = "fiqh", Title = "Günlük Hayat Fıkhı & Helal-Haram", Order = 4 }
            }
        });

        _categories.Add(new IslamCategory
        {
            Id = "aqidah",
            Name = "Akaid & İman Esasları",
            Icon = "shield-check",
            Color = "#f59e0b",
            Topics = new()
            {
                new() { Id = "aqidah_iman", CategoryId = "aqidah", Title = "6 İman Esası & Tevhid İnancı", Order = 1 },
                new() { Id = "aqidah_esma", CategoryId = "aqidah", Title = "Esmâ-i Hüsnâ & Anlamları", Order = 2 },
                new() { Id = "aqidah_kader", CategoryId = "aqidah", Title = "Kader & Tevekkül Meselesi", Order = 3 }
            }
        });

        _categories.Add(new IslamCategory
        {
            Id = "sirah",
            Name = "Siyer & İslam Tarihi",
            Icon = "compass",
            Color = "#ec4899",
            Topics = new()
            {
                new() { Id = "sirah_mekke", CategoryId = "sirah", Title = "Hz. Peygamber'in Hayatı (Mekke Dönemi)", Order = 1 },
                new() { Id = "sirah_medine", CategoryId = "sirah", Title = "Hicret & Medine İslam Toplumu", Order = 2 },
                new() { Id = "sirah_sahabe", CategoryId = "sirah", Title = "Hulefâ-yi Râşidîn & Sahabe Modeli", Order = 3 }
            }
        });

        _categories.Add(new IslamCategory
        {
            Id = "hadith",
            Name = "Hadis & Sünnet",
            Icon = "scroll",
            Color = "#8b5cf6",
            Topics = new()
            {
                new() { Id = "hadith_usul", CategoryId = "hadith", Title = "Hadis Usulü & Sıhhat Dereceleri", Order = 1 },
                new() { Id = "hadith_riyaz", CategoryId = "hadith", Title = "Riyâzu's-Salihîn Okumaları", Order = 2 },
                new() { Id = "hadith_sunnet", CategoryId = "hadith", Title = "Günlük Yaşamda Nebevî Sünnetler", Order = 3 }
            }
        });

        _categories.Add(new IslamCategory
        {
            Id = "ahlak",
            Name = "Ahlak & Nefis Terbiyesi",
            Icon = "heart",
            Color = "#14b8a6",
            Topics = new()
            {
                new() { Id = "ahlak_ihlas", CategoryId = "ahlak", Title = "İhlas, Takva & Huşu Bilinci", Order = 1 },
                new() { Id = "ahlak_guzel", CategoryId = "ahlak", Title = "Gıybet, Kibir ve Hasetten Korunma", Order = 2 },
                new() { Id = "ahlak_zikir", CategoryId = "ahlak", Title = "Günlük Dualar & Sabah-Akşam Virdleri", Order = 3 }
            }
        });

        // Seed Notlar
        var n1 = new IslamStudyNote
        {
            UserId = "demo_user",
            TopicId = "quran_tefsir",
            Title = "Asr Suresi Tahlili",
            Content = "Zamandan istifade etmeyen ziyandadır; ancak iman edenler, salih amel işleyenler, hakkı ve sabrı tavsiye edenler müstesnadır.",
            ReferenceSource = "Asr Suresi 1-3. Ayetler, Râzî Tefsiri",
            CreatedAt = DateTime.UtcNow.AddDays(-3)
        };

        var n2 = new IslamStudyNote
        {
            UserId = "demo_user",
            TopicId = "fiqh_namaz",
            Title = "Ta'dil-i Erkanın Önemi",
            Content = "Rüku ve secdelerde sükunet buluncaya kadar beklemek vaciptir/farzdır. Namazın ruhu huzur ve intizamdır.",
            ReferenceSource = "Büyük İslam İlmihali, Namaz Bahsi",
            CreatedAt = DateTime.UtcNow.AddDays(-8)
        };

        _notes.TryAdd(n1.Id, n1);
        _notes.TryAdd(n2.Id, n2);
    }

    public Task<IEnumerable<IslamCategory>> GetCurriculumAsync(CancellationToken cancellationToken = default)
    {
        return Task.FromResult<IEnumerable<IslamCategory>>(_categories);
    }

    public Task AddTopicAsync(string categoryId, IslamTopic topic, CancellationToken cancellationToken = default)
    {
        var cat = _categories.FirstOrDefault(c => c.Id == categoryId);
        if (cat != null)
        {
            cat.Topics.Add(topic);
        }
        return Task.CompletedTask;
    }

    public Task UpdateTopicAsync(string categoryId, IslamTopic topic, CancellationToken cancellationToken = default)
    {
        var cat = _categories.FirstOrDefault(c => c.Id == categoryId);
        if (cat != null)
        {
            var idx = cat.Topics.FindIndex(t => t.Id == topic.Id);
            if (idx >= 0)
            {
                cat.Topics[idx] = topic;
            }
        }
        return Task.CompletedTask;
    }

    public Task DeleteTopicAsync(string categoryId, string topicId, CancellationToken cancellationToken = default)
    {
        var cat = _categories.FirstOrDefault(c => c.Id == categoryId);
        if (cat != null)
        {
            cat.Topics.RemoveAll(t => t.Id == topicId);
        }
        return Task.CompletedTask;
    }

    public Task<IEnumerable<IslamStudyNote>> GetNotesAsync(string userId, CancellationToken cancellationToken = default)
    {
        var result = _notes.Values.Where(n => n.UserId == userId).OrderByDescending(n => n.CreatedAt).AsEnumerable();
        return Task.FromResult(result);
    }

    public Task<IEnumerable<IslamStudyNote>> GetNotesByTopicAsync(string userId, string topicId, CancellationToken cancellationToken = default)
    {
        var result = _notes.Values.Where(n => n.UserId == userId && n.TopicId == topicId).OrderByDescending(n => n.CreatedAt).AsEnumerable();
        return Task.FromResult(result);
    }

    public Task AddNoteAsync(IslamStudyNote note, CancellationToken cancellationToken = default)
    {
        _notes.TryAdd(note.Id, note);
        return Task.CompletedTask;
    }

    public Task DeleteNoteAsync(string userId, Guid noteId, CancellationToken cancellationToken = default)
    {
        if (_notes.TryGetValue(noteId, out var note) && note.UserId == userId)
            _notes.TryRemove(noteId, out _);
        return Task.CompletedTask;
    }
}

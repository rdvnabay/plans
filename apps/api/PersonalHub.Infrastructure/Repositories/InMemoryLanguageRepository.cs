using System.Collections.Concurrent;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Infrastructure.Repositories;

public class InMemoryLanguageRepository : ILanguageRepository
{
    private readonly ConcurrentDictionary<string, LanguageProfile> _profiles = new();
    private readonly ConcurrentDictionary<Guid, VocabularyCard> _cards = new();

    public InMemoryLanguageRepository()
    {
        // Seed Diller
        var en = new LanguageProfile
        {
            UserId = "demo_user",
            LanguageCode = "en",
            LanguageName = "İngilizce",
            Flag = "🇬🇧",
            CurrentLevel = "B1",
            ListeningScore = 65,
            ReadingScore = 75,
            WritingScore = 50,
            SpeakingScore = 40
        };

        var ar = new LanguageProfile
        {
            UserId = "demo_user",
            LanguageCode = "ar",
            LanguageName = "Arapça",
            Flag = "🇸🇦",
            CurrentLevel = "A1",
            ListeningScore = 20,
            ReadingScore = 35,
            WritingScore = 15,
            SpeakingScore = 10
        };

        var de = new LanguageProfile
        {
            UserId = "demo_user",
            LanguageCode = "de",
            LanguageName = "Almanca",
            Flag = "🇩🇪",
            CurrentLevel = "A2",
            ListeningScore = 35,
            ReadingScore = 45,
            WritingScore = 30,
            SpeakingScore = 20
        };

        _profiles.TryAdd("demo_user_en", en);
        _profiles.TryAdd("demo_user_ar", ar);
        _profiles.TryAdd("demo_user_de", de);

        // Seed Kelimeler
        var card1 = new VocabularyCard
        {
            UserId = "demo_user",
            LanguageCode = "en",
            Word = "Resilience",
            Meaning = "Zorluklar karşısında toparlanma gücü, direnç",
            ExampleSentence = "Emotional resilience is essential for overcoming life challenges.",
            Phonetic = "/rɪˈzɪl.jəns/",
            NextReviewAt = DateTime.UtcNow.AddHours(-2) // Hemen tekrar edilmeli
        };

        var card2 = new VocabularyCard
        {
            UserId = "demo_user",
            LanguageCode = "en",
            Word = "Ubiquitous",
            Meaning = "Her yerde birden bulunan, yaygın",
            ExampleSentence = "Smartphones have become ubiquitous in modern society.",
            Phonetic = "/juːˈbɪk.wə.təs/",
            NextReviewAt = DateTime.UtcNow.AddDays(1)
        };

        var card3 = new VocabularyCard
        {
            UserId = "demo_user",
            LanguageCode = "ar",
            Word = "كِتَاب (Kitâb)",
            Meaning = "Kitap, yazılmış şey",
            ExampleSentence = "هَذَا كِتَابٌ مُفِيدٌ (Bu faydalı bir kitaptır)",
            Phonetic = "kitāb",
            NextReviewAt = DateTime.UtcNow.AddHours(-1)
        };

        _cards.TryAdd(card1.Id, card1);
        _cards.TryAdd(card2.Id, card2);
        _cards.TryAdd(card3.Id, card3);
    }

    public Task<IEnumerable<LanguageProfile>> GetProfilesAsync(string userId, CancellationToken cancellationToken = default)
    {
        var result = _profiles.Values.Where(p => p.UserId == userId).AsEnumerable();
        return Task.FromResult(result);
    }

    public Task<LanguageProfile?> GetProfileByCodeAsync(string userId, string languageCode, CancellationToken cancellationToken = default)
    {
        _profiles.TryGetValue($"{userId}_{languageCode}", out var profile);
        return Task.FromResult(profile);
    }

    public Task AddProfileAsync(LanguageProfile profile, CancellationToken cancellationToken = default)
    {
        _profiles.TryAdd($"{profile.UserId}_{profile.LanguageCode}", profile);
        return Task.CompletedTask;
    }

    public Task UpdateProfileAsync(LanguageProfile profile, CancellationToken cancellationToken = default)
    {
        profile.UpdatedAt = DateTime.UtcNow;
        _profiles[$"{profile.UserId}_{profile.LanguageCode}"] = profile;
        return Task.CompletedTask;
    }

    public Task<IEnumerable<VocabularyCard>> GetCardsByLanguageAsync(string userId, string languageCode, CancellationToken cancellationToken = default)
    {
        var result = _cards.Values
            .Where(c => c.UserId == userId && c.LanguageCode == languageCode)
            .OrderBy(c => c.NextReviewAt)
            .AsEnumerable();
        return Task.FromResult(result);
    }

    public Task<VocabularyCard?> GetCardByIdAsync(string userId, Guid id, CancellationToken cancellationToken = default)
    {
        _cards.TryGetValue(id, out var card);
        if (card?.UserId != userId)
            card = null;
        return Task.FromResult(card);
    }

    public Task AddCardAsync(VocabularyCard card, CancellationToken cancellationToken = default)
    {
        _cards.TryAdd(card.Id, card);
        return Task.CompletedTask;
    }

    public Task UpdateCardAsync(VocabularyCard card, CancellationToken cancellationToken = default)
    {
        _cards[card.Id] = card;
        return Task.CompletedTask;
    }

    public Task DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        _cards.TryRemove(id, out _);
        return Task.CompletedTask;
    }

    public Task DeleteCardAsync(string userId, Guid id, CancellationToken cancellationToken = default)
    {
        if (_cards.TryGetValue(id, out var card) && card.UserId == userId)
            _cards.TryRemove(id, out _);
        return Task.CompletedTask;
    }
}

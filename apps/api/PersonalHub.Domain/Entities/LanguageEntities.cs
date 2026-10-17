using PersonalHub.Domain.Enums;

namespace PersonalHub.Domain.Entities;

public class LanguageProfile
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public string LanguageCode { get; set; } = string.Empty; // en, ar, de
    public string LanguageName { get; set; } = string.Empty;
    public string Flag { get; set; } = string.Empty;
    public string CurrentLevel { get; set; } = "A1";
    public int ListeningScore { get; set; } = 20;
    public int ReadingScore { get; set; } = 30;
    public int WritingScore { get; set; } = 15;
    public int SpeakingScore { get; set; } = 10;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    private LanguageProfile() { }

    public static LanguageProfile Create(
        string userId,
        string languageCode,
        string languageName,
        string flag,
        string currentLevel,
        DateTime createdAt)
    {
        if (string.IsNullOrWhiteSpace(userId)) throw new ArgumentException("A language profile must belong to a user.", nameof(userId));
        if (string.IsNullOrWhiteSpace(languageCode)) throw new ArgumentException("A language code is required.", nameof(languageCode));
        if (string.IsNullOrWhiteSpace(languageName)) throw new ArgumentException("A language name is required.", nameof(languageName));

        return new LanguageProfile
        {
            UserId = userId,
            LanguageCode = languageCode.Trim(),
            LanguageName = languageName.Trim(),
            Flag = string.IsNullOrWhiteSpace(flag) ? "🌐" : flag.Trim(),
            CurrentLevel = NormalizeLevel(currentLevel),
            CreatedAt = createdAt,
            UpdatedAt = createdAt
        };
    }

    /// <summary>Seviye değişikliği (ör. A2 → B1); öğrenme ilerledikçe kullanıcı günceller.</summary>
    public void ChangeLevel(string level, DateTime updatedAt)
    {
        if (string.IsNullOrWhiteSpace(level)) throw new ArgumentException("A level is required.", nameof(level));
        CurrentLevel = NormalizeLevel(level);
        UpdatedAt = updatedAt;
    }

    private static string NormalizeLevel(string? level) =>
        string.IsNullOrWhiteSpace(level)
            ? "A1"
            : level.Trim().Equals("native", StringComparison.OrdinalIgnoreCase)
                ? "Native"
                : level.Trim().ToUpperInvariant();
}

public sealed class VocabularyCard
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string UserId { get; private set; } = string.Empty;
    public string LanguageCode { get; private set; } = string.Empty;
    public string Word { get; private set; } = string.Empty;
    public string Meaning { get; private set; } = string.Empty;
    public string? ExampleSentence { get; private set; }
    public string? Phonetic { get; private set; }
    public double EasinessFactor { get; private set; } = 2.5;
    public int IntervalDays { get; private set; } = 1;
    public int Repetitions { get; private set; }
    public DateTime NextReviewAt { get; private set; }
    public DateTime CreatedAt { get; private set; }

    private VocabularyCard() { }

    public static VocabularyCard Create(
        string userId,
        string languageCode,
        string word,
        string meaning,
        string? exampleSentence,
        string? phonetic,
        DateTime now)
    {
        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("A vocabulary card must belong to a user.", nameof(userId));
        if (string.IsNullOrWhiteSpace(languageCode))
            throw new ArgumentException("A language code is required.", nameof(languageCode));

        var card = new VocabularyCard
        {
            UserId = userId,
            LanguageCode = languageCode.Trim(),
            CreatedAt = now,
            NextReviewAt = now
        };
        card.UpdateContent(word, meaning, exampleSentence, phonetic);
        return card;
    }

    public void UpdateContent(string word, string meaning, string? exampleSentence, string? phonetic)
    {
        if (string.IsNullOrWhiteSpace(word))
            throw new ArgumentException("A word is required.", nameof(word));
        if (string.IsNullOrWhiteSpace(meaning))
            throw new ArgumentException("A meaning is required.", nameof(meaning));

        Word = word.Trim();
        Meaning = meaning.Trim();
        ExampleSentence = string.IsNullOrWhiteSpace(exampleSentence) ? null : exampleSentence.Trim();
        Phonetic = string.IsNullOrWhiteSpace(phonetic) ? null : phonetic.Trim();
    }

    public void Review(ReviewResult result, DateTime reviewedAt)
    {
        if (!Enum.IsDefined(result))
            throw new ArgumentOutOfRangeException(nameof(result));

        var quality = (int)result;
        if (quality < 3)
        {
            Repetitions = 0;
            IntervalDays = 1;
        }
        else
        {
            IntervalDays = Repetitions switch
            {
                0 => 1,
                1 => 6,
                _ => (int)Math.Round(IntervalDays * EasinessFactor)
            };
            Repetitions++;
        }

        EasinessFactor = Math.Max(1.3, EasinessFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
        NextReviewAt = reviewedAt.AddDays(IntervalDays);
    }
}

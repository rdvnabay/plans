namespace PersonalHub.Domain.Language;

public sealed class LanguageProfile
{
    public Guid Id { get; private set; }
    public string UserId { get; private set; } = string.Empty;
    public string LanguageCode { get; private set; } = string.Empty; // en, ar, de
    public string LanguageName { get; private set; } = string.Empty;
    public string Flag { get; private set; } = string.Empty;
    public string CurrentLevel { get; private set; } = LanguageLevels.Default;
    public int ListeningScore { get; private set; } = 20;
    public int ReadingScore { get; private set; } = 30;
    public int WritingScore { get; private set; } = 15;
    public int SpeakingScore { get; private set; } = 10;
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    private LanguageProfile() { }

    public static LanguageProfile Create(
        Guid id,
        string userId,
        string languageCode,
        string languageName,
        string flag,
        string currentLevel,
        DateTime createdAt)
    {
        if (id == Guid.Empty) throw new ArgumentException("A language profile id is required.", nameof(id));
        if (string.IsNullOrWhiteSpace(userId)) throw new ArgumentException("A language profile must belong to a user.", nameof(userId));
        if (string.IsNullOrWhiteSpace(languageCode)) throw new ArgumentException("A language code is required.", nameof(languageCode));
        if (string.IsNullOrWhiteSpace(languageName)) throw new ArgumentException("A language name is required.", nameof(languageName));

        return new LanguageProfile
        {
            Id = id,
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
            ? LanguageLevels.Default
            : level.Trim().Equals(LanguageLevels.Native, StringComparison.OrdinalIgnoreCase)
                ? LanguageLevels.Native
                : level.Trim().ToUpperInvariant();
}

namespace PersonalHub.Domain.Language;

public class LanguageProfile
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public string LanguageCode { get; set; } = string.Empty; // en, ar, de
    public string LanguageName { get; set; } = string.Empty;
    public string Flag { get; set; } = string.Empty;
    public string CurrentLevel { get; set; } = LanguageLevels.Default;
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
            ? LanguageLevels.Default
            : level.Trim().Equals(LanguageLevels.Native, StringComparison.OrdinalIgnoreCase)
                ? LanguageLevels.Native
                : level.Trim().ToUpperInvariant();
}

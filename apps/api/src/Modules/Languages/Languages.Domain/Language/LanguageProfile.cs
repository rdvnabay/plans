using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Language;

internal sealed class LanguageProfile : AggregateRoot<LanguageProfileId>
{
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

    private LanguageProfile()
    {
    }

    private LanguageProfile(LanguageProfileId id)
        : base(id)
    {
    }

    public static LanguageProfile Create(
        LanguageProfileId id,
        string userId,
        string languageCode,
        string languageName,
        string flag,
        string currentLevel,
        DateTime createdAt)
    {
        if (id.Value == Guid.Empty)
        {
            throw new LanguageDomainRuleViolationException("A language profile id is required.");
        }

        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new LanguageDomainRuleViolationException("A language profile must belong to a user.");
        }

        if (string.IsNullOrWhiteSpace(languageCode))
        {
            throw new LanguageDomainRuleViolationException("A language code is required.");
        }

        if (string.IsNullOrWhiteSpace(languageName))
        {
            throw new LanguageDomainRuleViolationException("A language name is required.");
        }

        EnsureUtc(createdAt, nameof(createdAt));

        return new LanguageProfile(id)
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
    public void ChangeLevel(
        string level,
        DateTime updatedAt)
    {
        if (string.IsNullOrWhiteSpace(level))
        {
            throw new LanguageDomainRuleViolationException("A level is required.");
        }

        EnsureUtc(updatedAt, nameof(updatedAt));

        CurrentLevel = NormalizeLevel(level);
        UpdatedAt = updatedAt;
    }

    private static void EnsureUtc(
        DateTime value,
        string parameterName)
    {
        if (value.Kind != DateTimeKind.Utc)
        {
            throw new LanguageDomainRuleViolationException($"The {parameterName} value must be UTC.");
        }
    }

    private static string NormalizeLevel(string? level) =>
        string.IsNullOrWhiteSpace(level)
            ? LanguageLevels.Default
            : level.Trim().Equals(LanguageLevels.Native, StringComparison.OrdinalIgnoreCase)
                ? LanguageLevels.Native
                : level.Trim().ToUpperInvariant();
}

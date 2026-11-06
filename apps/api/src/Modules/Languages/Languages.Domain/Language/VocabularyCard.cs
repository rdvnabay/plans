using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Language;

internal sealed class VocabularyCard : AggregateRoot<VocabularyCardId>
{
    private const double MinimumEasinessFactor = 1.3;
    private const double InitialEasinessFactor = 2.5;

    public string UserId { get; private set; } = string.Empty;

    public string LanguageCode { get; private set; } = string.Empty;

    public string Word { get; private set; } = string.Empty;

    public string Meaning { get; private set; } = string.Empty;

    public string? ExampleSentence { get; private set; }

    public string? Phonetic { get; private set; }

    public double EasinessFactor { get; private set; } = InitialEasinessFactor;

    public int IntervalDays { get; private set; } = 1;

    public int Repetitions { get; private set; }

    public DateTime NextReviewAt { get; private set; }

    public DateTime CreatedAt { get; private set; }

    private VocabularyCard()
    {
    }

    private VocabularyCard(VocabularyCardId id)
        : base(id)
    {
    }

    public static VocabularyCard Create(
        VocabularyCardId id,
        string userId,
        string languageCode,
        string word,
        string meaning,
        string? exampleSentence,
        string? phonetic,
        DateTime now)
    {
        if (id.Value == Guid.Empty)
        {
            throw new LanguageDomainRuleViolationException("A vocabulary card must have an identity.");
        }

        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new LanguageDomainRuleViolationException("A vocabulary card must belong to a user.");
        }

        if (string.IsNullOrWhiteSpace(languageCode))
        {
            throw new LanguageDomainRuleViolationException("A language code is required.");
        }

        EnsureUtc(now, nameof(now));

        var card = new VocabularyCard(id)
        {
            UserId = userId,
            LanguageCode = languageCode.Trim(),
            CreatedAt = now,
            NextReviewAt = now
        };

        card.UpdateContent(
            word,
            meaning,
            exampleSentence,
            phonetic);

        return card;
    }

    public void UpdateContent(
        string word,
        string meaning,
        string? exampleSentence,
        string? phonetic)
    {
        if (string.IsNullOrWhiteSpace(word))
        {
            throw new LanguageDomainRuleViolationException("A word is required.");
        }

        if (string.IsNullOrWhiteSpace(meaning))
        {
            throw new LanguageDomainRuleViolationException("A meaning is required.");
        }

        Word = word.Trim();
        Meaning = meaning.Trim();
        ExampleSentence = string.IsNullOrWhiteSpace(exampleSentence) ? null : exampleSentence.Trim();
        Phonetic = string.IsNullOrWhiteSpace(phonetic) ? null : phonetic.Trim();
    }

    public void Review(
        ReviewResult result,
        DateTime reviewedAt)
    {
        if (!Enum.IsDefined(result))
        {
            throw new LanguageDomainRuleViolationException("The review result is not supported.");
        }

        EnsureUtc(reviewedAt, nameof(reviewedAt));

        var quality = (int)result;
        var nextRepetitions = Repetitions;
        var nextIntervalDays = CalculateNextIntervalDays(quality, ref nextRepetitions);
        var nextEasinessFactor = CalculateNextEasinessFactor(quality);

        EnsureReviewDateCanBeCalculated(reviewedAt, nextIntervalDays);
        var nextReviewAt = reviewedAt.AddDays(nextIntervalDays);

        Repetitions = nextRepetitions;
        IntervalDays = nextIntervalDays;
        EasinessFactor = nextEasinessFactor;
        NextReviewAt = nextReviewAt;
    }

    private int CalculateNextIntervalDays(
        int quality,
        ref int repetitions)
    {
        if (quality < 3)
        {
            repetitions = 0;
            return 1;
        }

        var intervalDays = repetitions switch
        {
            0 => 1d,
            1 => 6d,
            _ => IntervalDays * EasinessFactor
        };

        if (!double.IsFinite(intervalDays) || intervalDays > int.MaxValue)
        {
            throw new LanguageDomainRuleViolationException("The next review interval exceeds the supported range.");
        }

        if (repetitions == int.MaxValue)
        {
            throw new LanguageDomainRuleViolationException("The repetition count exceeds the supported range.");
        }

        repetitions++;
        return (int)Math.Round(intervalDays);
    }

    private double CalculateNextEasinessFactor(
        int quality)
    {
        var qualityDifference = 5 - quality;
        var adjustment = 0.1 - qualityDifference * (0.08 + qualityDifference * 0.02);

        return Math.Max(MinimumEasinessFactor, EasinessFactor + adjustment);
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

    private static void EnsureReviewDateCanBeCalculated(
        DateTime reviewedAt,
        int intervalDays)
    {
        var remainingDays = (DateTime.MaxValue.Ticks - reviewedAt.Ticks) / TimeSpan.TicksPerDay;

        if (intervalDays > remainingDays)
        {
            throw new LanguageDomainRuleViolationException("The next review date exceeds the supported date range.");
        }
    }
}

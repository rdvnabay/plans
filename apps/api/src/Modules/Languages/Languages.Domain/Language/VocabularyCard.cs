using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Language;

public sealed class VocabularyCard : AggregateRoot<Guid>
{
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

    private VocabularyCard(Guid id) : base(id) { }

    public static VocabularyCard Create(
        Guid id,
        string userId,
        string languageCode,
        string word,
        string meaning,
        string? exampleSentence,
        string? phonetic,
        DateTime now)
    {
        if (id == Guid.Empty)
            throw new ArgumentException("A vocabulary card must have an identity.", nameof(id));
        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("A vocabulary card must belong to a user.", nameof(userId));
        if (string.IsNullOrWhiteSpace(languageCode))
            throw new ArgumentException("A language code is required.", nameof(languageCode));

        var card = new VocabularyCard(id)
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

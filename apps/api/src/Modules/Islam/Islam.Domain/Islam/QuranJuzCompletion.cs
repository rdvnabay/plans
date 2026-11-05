namespace PersonalHub.Domain.Islam;

public sealed class QuranJuzCompletion
{
    public const int TotalJuz = 30;

    public Guid Id { get; private set; }
    public string UserId { get; private set; } = string.Empty;
    public int KhatmNumber { get; private set; }
    public int JuzNumber { get; private set; }
    public DateOnly CompletedOn { get; private set; }

    private QuranJuzCompletion() { }

    public static QuranJuzCompletion Create(
        Guid id,
        string userId,
        int khatmNumber,
        int juzNumber,
        DateOnly completedOn)
    {
        if (id == Guid.Empty)
            throw new ArgumentException("A Quran completion must have an identity.", nameof(id));
        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("A Quran completion must belong to a user.", nameof(userId));
        if (khatmNumber < 1)
            throw new ArgumentOutOfRangeException(nameof(khatmNumber));
        if (juzNumber is < 1 or > TotalJuz)
            throw new ArgumentOutOfRangeException(nameof(juzNumber));
        if (completedOn == default)
            throw new ArgumentOutOfRangeException(nameof(completedOn));

        return new QuranJuzCompletion
        {
            Id = id,
            UserId = userId,
            KhatmNumber = khatmNumber,
            JuzNumber = juzNumber,
            CompletedOn = completedOn
        };
    }

    public void ChangeCompletionDate(DateOnly completedOn)
    {
        if (completedOn == default)
            throw new ArgumentOutOfRangeException(nameof(completedOn));

        CompletedOn = completedOn;
    }
}

using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Islam;

internal sealed class QuranReadingProgressDay : AggregateRoot<QuranReadingProgressDayId>
{
    public const int TotalPages = 604;

    public string UserId { get; private set; } = string.Empty;
    public int KhatmNumber { get; private set; }
    public DateOnly Date { get; private set; }
    public int StartPage { get; private set; }
    public int LastPage { get; private set; }

    private QuranReadingProgressDay() { }

    private QuranReadingProgressDay(QuranReadingProgressDayId id) : base(id) { }

    public static QuranReadingProgressDay Create(
        QuranReadingProgressDayId id,
        string userId,
        int khatmNumber,
        DateOnly date,
        int startPage,
        int lastPage)
    {
        if (id.Value == Guid.Empty)
            throw new ArgumentException("A Quran reading record must have an identity.", nameof(id));
        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("A Quran reading record must belong to a user.", nameof(userId));
        if (khatmNumber < 1)
            throw new ArgumentOutOfRangeException(nameof(khatmNumber));
        if (date == default)
            throw new ArgumentOutOfRangeException(nameof(date));

        ValidateRange(startPage, lastPage);

        return new QuranReadingProgressDay(id)
        {
            UserId = userId,
            KhatmNumber = khatmNumber,
            Date = date,
            StartPage = startPage,
            LastPage = lastPage
        };
    }

    public void UpdateProgress(int startPage, int lastPage)
    {
        ValidateRange(startPage, lastPage);
        StartPage = startPage;
        LastPage = lastPage;
    }

    private static void ValidateRange(int startPage, int lastPage)
    {
        if (startPage is < 1 or > TotalPages)
            throw new ArgumentOutOfRangeException(nameof(startPage));
        if (lastPage is < 1 or > TotalPages)
            throw new ArgumentOutOfRangeException(nameof(lastPage));
        if (lastPage < startPage)
            throw new ArgumentException("Last page cannot precede start page.");
    }
}

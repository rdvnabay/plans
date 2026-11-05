namespace PersonalHub.Domain.Islam;

public sealed class QuranReadingProgressDay
{
    public const int TotalPages = 604;

    public Guid Id { get; private set; }
    public string UserId { get; private set; } = string.Empty;
    public int KhatmNumber { get; private set; }
    public DateOnly Date { get; private set; }
    public int StartPage { get; private set; }
    public int LastPage { get; private set; }

    private QuranReadingProgressDay() { }

    public static QuranReadingProgressDay Create(
        Guid id,
        string userId,
        int khatmNumber,
        DateOnly date,
        int startPage,
        int lastPage)
    {
        if (id == Guid.Empty)
            throw new ArgumentException("A Quran reading record must have an identity.", nameof(id));
        if (string.IsNullOrWhiteSpace(userId))
            throw new ArgumentException("A Quran reading record must belong to a user.", nameof(userId));
        if (khatmNumber < 1)
            throw new ArgumentOutOfRangeException(nameof(khatmNumber));
        if (date == default)
            throw new ArgumentOutOfRangeException(nameof(date));

        ValidateRange(startPage, lastPage);

        return new QuranReadingProgressDay
        {
            Id = id,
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
        if (startPage is < 0 or >= TotalPages)
            throw new ArgumentOutOfRangeException(nameof(startPage));
        if (lastPage <= startPage || lastPage > TotalPages)
            throw new ArgumentOutOfRangeException(nameof(lastPage));
    }
}

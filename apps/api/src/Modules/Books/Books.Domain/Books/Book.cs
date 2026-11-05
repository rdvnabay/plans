namespace PersonalHub.Domain.Books;

public sealed class Book
{
    public Guid Id { get; private set; }
    public string UserId { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public string Author { get; private set; } = string.Empty;
    public string? Isbn { get; private set; }
    public string? Category { get; private set; }
    public int TotalPages { get; private set; }
    public int CurrentPage { get; private set; }
    public int ReadingCycleNumber { get; private set; } = 1;
    public BookStatus Status { get; private set; } = BookStatus.Planned;
    public int? Rating { get; private set; }
    public string? Summary { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    private Book() { }

    public static Book Create(
        Guid id,
        string userId,
        string title,
        string author,
        string? isbn,
        string? category,
        int totalPages,
        BookStatus status,
        DateTime createdAt)
    {
        if (id == Guid.Empty) throw new ArgumentException("A book id is required.", nameof(id));
        if (string.IsNullOrWhiteSpace(userId)) throw new ArgumentException("A book must belong to a user.", nameof(userId));

        var book = new Book
        {
            Id = id,
            UserId = userId,
            CreatedAt = createdAt,
            UpdatedAt = createdAt
        };
        book.UpdateDetails(title, author, isbn, category, totalPages, 0, status, createdAt);
        return book;
    }

    public void RecordProgress(int currentPage, DateTime updatedAt)
    {
        CurrentPage = Math.Clamp(currentPage, 0, TotalPages);
        if (CurrentPage >= TotalPages)
            Status = BookStatus.Done;
        else if (CurrentPage > 0 && Status == BookStatus.Planned)
            Status = BookStatus.Reading;
        UpdatedAt = updatedAt;
    }

    /// <summary>
    /// Okuma kaydı silinince kalınan sayfayı geri çeker; bitmiş sayılan kitap sona ulaşmıyorsa yeniden
    /// "okunuyor" olur.
    /// </summary>
    public void RollBackProgress(int currentPage, DateTime correctedAt)
    {
        CurrentPage = Math.Clamp(currentPage, 0, TotalPages);
        if (Status == BookStatus.Done && CurrentPage < TotalPages)
            Status = BookStatus.Reading;
        UpdatedAt = correctedAt;
    }

    /// <summary>Yeni okuma turu yalnızca bitirilmiş kitapta başlar; kural burada tek kez tanımlıdır.</summary>
    public bool CanStartNewReadingCycle => Status == BookStatus.Done;

    public void StartNewReadingCycle(DateTime startedAt)
    {
        if (!CanStartNewReadingCycle)
            throw new BookDomainRuleViolationException("A new reading cycle can only start after the book is completed.");

        ReadingCycleNumber++;
        CurrentPage = 0;
        Status = BookStatus.Reading;
        UpdatedAt = startedAt;
    }

    public void UpdateDetails(string title, string author, string? isbn, string? category,
        int totalPages, int currentPage, BookStatus status, DateTime updatedAt)
    {
        if (string.IsNullOrWhiteSpace(title))
            throw new ArgumentException("A book title is required.", nameof(title));
        if (totalPages <= 0)
            throw new ArgumentOutOfRangeException(nameof(totalPages), "Total pages must be greater than zero.");

        Title = title.Trim();
        Author = author.Trim();
        Isbn = string.IsNullOrWhiteSpace(isbn) ? null : isbn.Trim();
        Category = string.IsNullOrWhiteSpace(category) ? null : category.Trim();
        TotalPages = totalPages;
        CurrentPage = Math.Clamp(currentPage, 0, totalPages);
        Status = status;
        UpdatedAt = updatedAt;
    }
}


namespace PersonalHub.Domain.Books;

public class Book
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Author { get; set; } = string.Empty;
    public string? Isbn { get; set; }
    public string? Category { get; set; }
    public int TotalPages { get; set; }
    public int CurrentPage { get; set; }
    public int ReadingCycleNumber { get; private set; } = 1;
    public BookStatus Status { get; set; } = BookStatus.Planned;
    public int? Rating { get; set; }
    public string? Summary { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public void RecordProgress(int currentPage)
    {
        CurrentPage = Math.Clamp(currentPage, 0, TotalPages);
        if (CurrentPage >= TotalPages)
            Status = BookStatus.Done;
        else if (CurrentPage > 0 && Status == BookStatus.Planned)
            Status = BookStatus.Reading;
        UpdatedAt = DateTime.UtcNow;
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
        int totalPages, int currentPage, BookStatus status)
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
        UpdatedAt = DateTime.UtcNow;
    }
}

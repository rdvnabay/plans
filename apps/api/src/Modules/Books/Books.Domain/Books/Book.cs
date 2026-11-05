using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Books;

public sealed class Book : AggregateRoot<Guid>
{
    private readonly List<BookNote> _notes = [];

    private Book()
    {
    }

    private Book(Guid id) : base(id)
    {
    }

    public string UserId { get; private set; } = string.Empty;
    public string Title { get; private set; } = string.Empty;
    public string Author { get; private set; } = string.Empty;
    public int TotalPages { get; private set; }
    public int CurrentPage { get; private set; }
    public int ReadingCycleNumber { get; private set; } = 1;
    public BookStatus Status { get; private set; } = BookStatus.Planned;
    public int? Rating { get; private set; }
    public string? Summary { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }
    public IReadOnlyCollection<BookNote> Notes => _notes.AsReadOnly();

    public static Book Create(
        Guid id,
        string userId,
        string title,
        string author,
        int totalPages,
        BookStatus status,
        DateTime createdAt)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException("A book id is required.", nameof(id));
        }

        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new ArgumentException("A book must belong to a user.", nameof(userId));
        }

        var book = new Book(id)
        {
            UserId = userId,
            CreatedAt = createdAt,
            UpdatedAt = createdAt
        };

        book.UpdateDetails(title, author, totalPages, 0, status, createdAt);
        return book;
    }

    public void AddNote(BookNote note)
    {
        ArgumentNullException.ThrowIfNull(note);
        if (note.BookId != Id)
        {
            throw new BookDomainRuleViolationException("A note must belong to this book.");
        }

        _notes.Add(note);
    }

    internal IReadOnlyCollection<BookNote> RemoveAllNotes()
    {
        var notes = _notes.ToArray();
        _notes.Clear();
        return notes;
    }

    public void RecordProgress(int currentPage, DateTime updatedAt)
    {
        CurrentPage = Math.Clamp(currentPage, 0, TotalPages);
        if (CurrentPage >= TotalPages)
        {
            Status = BookStatus.Done;
        }
        else if (CurrentPage > 0 && Status == BookStatus.Planned)
        {
            Status = BookStatus.Reading;
        }

        UpdatedAt = updatedAt;
    }

    public void RollBackProgress(int currentPage, DateTime correctedAt)
    {
        CurrentPage = Math.Clamp(currentPage, 0, TotalPages);
        if (Status == BookStatus.Done && CurrentPage < TotalPages)
        {
            Status = BookStatus.Reading;
        }

        UpdatedAt = correctedAt;
    }

    public bool CanStartNewReadingCycle => Status == BookStatus.Done;

    public void StartNewReadingCycle(DateTime startedAt)
    {
        if (!CanStartNewReadingCycle)
        {
            throw new BookDomainRuleViolationException("A new reading cycle can only start after the book is completed.");
        }

        ReadingCycleNumber++;
        CurrentPage = 0;
        Status = BookStatus.Reading;
        UpdatedAt = startedAt;
    }

    public void UpdateDetails(
        string title,
        string author,
        int totalPages,
        int currentPage,
        BookStatus status,
        DateTime updatedAt)
    {
        if (string.IsNullOrWhiteSpace(title))
        {
            throw new ArgumentException("A book title is required.", nameof(title));
        }

        if (totalPages <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(totalPages), "Total pages must be greater than zero.");
        }

        Title = title.Trim();
        Author = author.Trim();
        TotalPages = totalPages;
        CurrentPage = Math.Clamp(currentPage, 0, totalPages);
        Status = status;
        UpdatedAt = updatedAt;
    }
}

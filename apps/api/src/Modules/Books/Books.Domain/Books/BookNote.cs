using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Books;

internal sealed class BookNote : Entity<BookNoteId>
{
    private BookNote()
    {
    }

    private BookNote(BookNoteId id)
        : base(id)
    {
    }

    public BookId BookId { get; private set; }

    public string Content { get; private set; } = string.Empty;

    public int? PageNumber { get; private set; }

    public DateTime CreatedAt { get; private set; }

    public static BookNote Create(
        BookNoteId id,
        BookId bookId,
        string content,
        int? pageNumber,
        DateTime createdAt)
    {
        if (id.Value == Guid.Empty)
        {
            throw new ArgumentException("A book note id is required.", nameof(id));
        }

        if (bookId.Value == Guid.Empty)
        {
            throw new ArgumentException("A book note must belong to a book.", nameof(bookId));
        }

        if (string.IsNullOrWhiteSpace(content))
        {
            throw new ArgumentException("A note content is required.", nameof(content));
        }

        return new BookNote(id)
        {
            BookId = bookId,
            Content = content.Trim(),
            PageNumber = pageNumber,
            CreatedAt = createdAt
        };
    }
}

using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Domain.Books;

public sealed class BookNote : Entity<Guid>
{
    private BookNote()
    {
    }

    private BookNote(Guid id) : base(id)
    {
    }

    public Guid BookId { get; private set; }
    public string Content { get; private set; } = string.Empty;
    public int? PageNumber { get; private set; }
    public DateTime CreatedAt { get; private set; }

    public static BookNote Create(
        Guid id,
        Guid bookId,
        string content,
        int? pageNumber,
        DateTime createdAt)
    {
        if (id == Guid.Empty)
        {
            throw new ArgumentException("A book note id is required.", nameof(id));
        }

        if (bookId == Guid.Empty)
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

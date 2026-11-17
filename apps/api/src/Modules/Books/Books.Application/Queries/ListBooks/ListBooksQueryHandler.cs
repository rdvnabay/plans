using System.Globalization;
using System.Text;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Contracts;

namespace PersonalHub.Modules.Books.Application.Queries.ListBooks;

internal sealed class ListBooksQueryHandler(IBookRepository bookRepository)
    : IQueryHandler<ListBooksQuery, PagedBooksDto>
{
    public async Task<PagedBooksDto> HandleAsync(
        ListBooksQuery query,
        CancellationToken cancellationToken = default)
    {
        var pageSize = Math.Clamp(query.Limit, 1, 100);
        var (cursorUpdatedAt, cursorId) = ParseCursor(query.Cursor);

        var books = (await bookRepository.ListPagedAsync(
            query.UserId,
            query.Query,
            query.Status,
            pageSize + 1,
            cursorUpdatedAt,
            cursorId,
            cancellationToken)).ToList();

        var hasMore = books.Count > pageSize;
        if (hasMore)
        {
            books.RemoveAt(books.Count - 1);
        }

        var items = books.Select(b => new BookItemDto(
            b.Id.Value,
            b.Title,
            b.Author,
            b.TotalPages,
            b.CurrentPage,
            b.TotalPages > 0 ? Math.Round((double)b.CurrentPage / b.TotalPages * 100, 1) : 0,
            (int)b.Status,
            b.ReadingCycleNumber,
            b.Rating,
            b.UpdatedAt)).ToList();

        string? nextCursor = null;
        if (hasMore && books.Count > 0)
        {
            var last = books[^1];
            nextCursor = CreateCursor(last.UpdatedAt, last.Id.Value);
        }

        return new PagedBooksDto(items, nextCursor);
    }

    private static (DateTime? UpdatedAt, Guid? Id) ParseCursor(string? cursor)
    {
        if (string.IsNullOrWhiteSpace(cursor))
        {
            return (null, null);
        }

        try
        {
            var decoded = Encoding.UTF8.GetString(Convert.FromBase64String(cursor));
            var parts = decoded.Split('|');
            if (parts.Length == 2 &&
                DateTime.TryParse(parts[0], CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind, out var dt) &&
                Guid.TryParse(parts[1], out var id))
            {
                return (dt, id);
            }
        }
        catch
        {
            // Invalid cursor falls back to first page
        }

        return (null, null);
    }

    private static string CreateCursor(DateTime updatedAt, Guid id)
    {
        var raw = $"{updatedAt:O}|{id:D}";
        return Convert.ToBase64String(Encoding.UTF8.GetBytes(raw));
    }
}

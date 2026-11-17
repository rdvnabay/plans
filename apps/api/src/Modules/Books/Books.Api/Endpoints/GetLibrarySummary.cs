using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Contracts;
using PersonalHub.Modules.Books.Application.Queries.GetLibrarySummary;
using PersonalHub.Modules.Books.Application.Queries.ListBooks;

namespace PersonalHub.Modules.Books.Api.Endpoints;

public sealed record ListBooksRequest(
    string? Query = null,
    string? Status = null,
    int? Limit = null,
    string? Cursor = null)
{
    public bool HasPaginationOrFilter =>
        Limit.HasValue ||
        !string.IsNullOrWhiteSpace(Cursor) ||
        !string.IsNullOrWhiteSpace(Query) ||
        !string.IsNullOrWhiteSpace(Status);
}

internal sealed class GetLibrarySummaryEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("", HandleAsync).WithName("GetBooks");
        app.MapGet("summary", HandleSummaryExplicitAsync).WithName("GetLibrarySummaryExplicit");
    }

    private static async Task<IResult> HandleAsync(
        [AsParameters] ListBooksRequest request,
        IQueryHandler<ListBooksQuery, PagedBooksDto> listHandler,
        IQueryHandler<GetLibrarySummaryQuery, LibrarySummaryDto> summaryHandler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        if (request.HasPaginationOrFilter)
        {
            var status = ParseStatus(request.Status);
            var query = new ListBooksQuery(
                currentUser.Id,
                request.Query,
                status,
                request.Limit ?? 20,
                request.Cursor);

            var paged = await listHandler.HandleAsync(query, cancellationToken);
            return TypedResults.Ok(new { data = paged.Items, nextCursor = paged.NextCursor });
        }

        var summary = await summaryHandler.HandleAsync(new GetLibrarySummaryQuery(currentUser.Id), cancellationToken);
        return TypedResults.Ok(new { data = summary });
    }

    private static async Task<IResult> HandleSummaryExplicitAsync(
        IQueryHandler<GetLibrarySummaryQuery, LibrarySummaryDto> summaryHandler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var summary = await summaryHandler.HandleAsync(new GetLibrarySummaryQuery(currentUser.Id), cancellationToken);
        return TypedResults.Ok(new { data = summary });
    }

    private static BookStatus? ParseStatus(string? status)
    {
        if (string.IsNullOrWhiteSpace(status))
        {
            return null;
        }

        if (int.TryParse(status, out var sInt) && Enum.IsDefined(typeof(BookStatus), sInt))
        {
            return (BookStatus)sInt;
        }

        if (Enum.TryParse<BookStatus>(status, ignoreCase: true, out var sEnum))
        {
            return sEnum;
        }

        return null;
    }
}

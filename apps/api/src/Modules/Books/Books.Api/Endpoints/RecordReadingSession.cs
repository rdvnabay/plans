using PersonalHub.Modules.Books.Application.Commands.RecordReadingSession;

namespace PersonalHub.Modules.Books.Api.Endpoints;

internal sealed record RecordReadingSessionRequest(
    int NewCurrentPage,
    int DurationMinutes,
    string? Notes,
    DateTimeOffset? SessionDate = null,
    int? StartPage = null,
    int? EndPage = null,
    Guid? PlanBlockId = null);

internal sealed class RecordReadingSessionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/{id:guid}/sessions", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        RecordReadingSessionRequest request,
        ICommandHandler<RecordReadingSessionCommand, Guid> handler,
        IQueryHandler<GetBookByIdQuery, BookDetailDto> getBookByIdHandler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new RecordReadingSessionCommand(
            currentUser.Id,
            id,
            request.StartPage,
            request.EndPage,
            request.NewCurrentPage,
            request.DurationMinutes,
            request.Notes,
            request.SessionDate,
            request.PlanBlockId);
        var bookId = await handler.HandleAsync(command, cancellationToken);
        var book = await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(currentUser.Id, bookId), cancellationToken);
        return TypedResults.CreatedAtRoute(new { data = book }, "GetBookById", new { id = book.Id });
    }
}

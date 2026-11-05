using FluentValidation;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application.Commands.RecordReadingSession;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;

namespace PersonalHub.Modules.Books.Api.Endpoints;

internal sealed record RecordReadingSessionRequest(
    int NewCurrentPage,
    int DurationMinutes,
    string? Notes,
    DateTimeOffset? SessionDate = null,
    int? StartPage = null,
    int? EndPage = null,
    Guid? PlanBlockId = null);

internal sealed class RecordReadingSessionRequestValidator : AbstractValidator<RecordReadingSessionRequest>
{
    public RecordReadingSessionRequestValidator()
    {
        RuleFor(request => request.NewCurrentPage).GreaterThanOrEqualTo(0);
        RuleFor(request => request.DurationMinutes).InclusiveBetween(0, 1440);
        RuleFor(request => request.Notes).MaximumLength(2000);
        RuleFor(request => request.StartPage).GreaterThanOrEqualTo(0).When(request => request.StartPage.HasValue);
        RuleFor(request => request.EndPage).GreaterThanOrEqualTo(0).When(request => request.EndPage.HasValue);
        RuleFor(request => request.EndPage)
            .GreaterThanOrEqualTo(request => request.StartPage!.Value)
            .When(request => request.StartPage.HasValue && request.EndPage.HasValue);
        RuleFor(request => request.EndPage)
            .LessThanOrEqualTo(request => request.NewCurrentPage)
            .When(request => request.EndPage.HasValue);
    }
}

internal sealed class RecordReadingSessionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/{id:guid}/sessions", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        RecordReadingSessionRequest request,
        RecordReadingSessionCommandHandler handler,
        GetBookByIdQueryHandler getBookByIdHandler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new RecordReadingSessionCommand(currentUser.Id, id, request.StartPage, request.EndPage,
            request.NewCurrentPage, request.Notes, request.SessionDate, request.PlanBlockId);
        var bookId = await handler.HandleAsync(command, cancellationToken);
        var book = await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(currentUser.Id, bookId), cancellationToken);
        return TypedResults.CreatedAtRoute(new { data = book }, "GetBookById", new { id = book.Id });
    }
}

using PersonalHub.Modules.Islam.Application.Commands.DeleteQuranReadingProgress;

namespace PersonalHub.Modules.Islam.Api.Endpoints;

internal sealed class DeleteQuranReadingProgressEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/quran-reading/{readingId:guid}", HandleAsync)
            .WithTags("Islam - Quran Reading");
    }

    private static async Task<IResult> HandleAsync(
        Guid readingId,
        DeleteQuranReadingProgressCommandHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var deleted = await handler.HandleAsync(new DeleteQuranReadingProgressCommand(currentUser.Id, readingId), cancellationToken);
        return deleted ? TypedResults.NoContent() : TypedResults.NotFound();
    }
}

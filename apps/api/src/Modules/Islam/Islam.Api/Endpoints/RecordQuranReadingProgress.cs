using PersonalHub.Modules.Islam.Application.Commands.RecordQuranReadingProgress;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Api.Endpoints;

internal sealed record RecordQuranReadingProgressRequest(DateOnly Date, int LastPage);

internal sealed class RecordQuranReadingProgressEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/quran-reading", HandleAsync)
            .WithTags("Islam - Quran Reading");
    }

    private static async Task<IResult> HandleAsync(
        RecordQuranReadingProgressRequest request,
        ICommandHandler<RecordQuranReadingProgressCommand, QuranReadingProgressDayDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new RecordQuranReadingProgressCommand(currentUser.Id, request.Date, request.LastPage),
            cancellationToken);

        return TypedResults.Ok(new { data = result });
    }
}

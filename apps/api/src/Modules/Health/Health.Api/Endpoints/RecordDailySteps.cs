using PersonalHub.Modules.Health.Application.Commands.RecordDailySteps;

namespace PersonalHub.Modules.Health.Api.Endpoints;

internal sealed record RecordDailyStepsRequest(DateOnly Date, int Steps);

internal sealed class RecordDailyStepsEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/steps", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        RecordDailyStepsRequest request,
        ICommandHandler<RecordDailyStepsCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new RecordDailyStepsCommand(currentUser.Id, request.Date, request.Steps),
            cancellationToken);

        return TypedResults.Ok(new { data = new { request.Date, request.Steps } });
    }
}

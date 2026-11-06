using PersonalHub.Modules.Health.Application.Commands.RecordWeight;
using PersonalHub.Modules.Health.Application.Contracts;

namespace PersonalHub.Modules.Health.Api.Endpoints;

internal sealed record RecordWeightRequest(DateTime MeasuredAt, decimal WeightKg, string? Note);

internal sealed class RecordWeightEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/weights", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        RecordWeightRequest request,
        ICommandHandler<RecordWeightCommand, RecordedWeightDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var weight = await handler.HandleAsync(
            new RecordWeightCommand(currentUser.Id, request.MeasuredAt, request.WeightKg, request.Note),
            cancellationToken);

        return TypedResults.CreatedAtRoute(
            new { data = weight },
            "GetHealthSummary");
    }
}

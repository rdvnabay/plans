using PersonalHub.Modules.Sports.Application.Commands.RecordSportSession;

namespace PersonalHub.Modules.Sports.Api.Endpoints;

internal sealed record RecordSportSessionRequest(
    string Branch,
    int DurationMinutes,
    double? DistanceKm,
    int? CaloriesBurned,
    string? Notes,
    DateTime? SessionDate,
    Guid? PlanBlockId = null);

internal sealed class RecordSportSessionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/sessions", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        RecordSportSessionRequest request,
        ICommandHandler<RecordSportSessionCommand, SportSessionDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new RecordSportSessionCommand(
            currentUser.Id,
            request.Branch,
            request.DurationMinutes,
            request.DistanceKm,
            request.CaloriesBurned,
            request.Notes,
            request.SessionDate,
            request.PlanBlockId);

        var created = await handler.HandleAsync(command, cancellationToken);

        return Results.CreatedAtRoute(
            "GetSportsSummary",
            routeValues: null,
            new { data = created });
    }
}

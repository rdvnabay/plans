using PersonalHub.Modules.Sports.Application.Commands.UpdateSportSession;

namespace PersonalHub.Modules.Sports.Api.Endpoints;

internal sealed record UpdateSportSessionRequest(
    string Branch,
    int DurationMinutes,
    double? DistanceKm,
    int? CaloriesBurned,
    string? Notes,
    DateTime? SessionDate);

internal sealed class UpdateSportSessionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/sessions/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        UpdateSportSessionRequest request,
        ICommandHandler<UpdateSportSessionCommand, SportSessionDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new UpdateSportSessionCommand(
            currentUser.Id,
            id,
            request.Branch,
            request.DurationMinutes,
            request.DistanceKm,
            request.CaloriesBurned,
            request.Notes,
            request.SessionDate);

        var updated = await handler.HandleAsync(command, cancellationToken);

        return Results.Ok(new { data = updated });
    }
}

using PersonalHub.Modules.StudySessions.Application.Commands.AdjustStudySession;

namespace PersonalHub.Modules.StudySessions.Api.Endpoints;

internal sealed record AdjustStudySessionRequest(
    DateTimeOffset? SessionDate,
    int? DurationMinutes,
    string? SubjectName = null,
    int? StartPage = null,
    int? EndPage = null,
    string? Notes = null);

internal sealed class AdjustStudySessionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPatch("/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        AdjustStudySessionRequest request,
        ICommandHandler<AdjustStudySessionCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new AdjustStudySessionCommand(
            currentUser.Id,
            id,
            request.SessionDate,
            request.DurationMinutes,
            request.SubjectName,
            request.StartPage,
            request.EndPage,
            request.Notes);

        await handler.HandleAsync(command, cancellationToken);

        return Results.NoContent();
    }
}

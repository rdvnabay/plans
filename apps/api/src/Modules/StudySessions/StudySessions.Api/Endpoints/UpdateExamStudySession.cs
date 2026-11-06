using PersonalHub.Modules.StudySessions.Application.Commands.UpdateExamStudySession;

namespace PersonalHub.Modules.StudySessions.Api.Endpoints;

internal sealed record UpdateExamStudySessionRequest(
    int DurationMinutes,
    int CorrectCount,
    int IncorrectCount,
    int EmptyCount,
    string? Notes);

internal sealed class UpdateExamStudySessionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/{id:guid}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid id,
        UpdateExamStudySessionRequest request,
        ICommandHandler<UpdateExamStudySessionCommand> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new UpdateExamStudySessionCommand(
            currentUser.Id,
            id,
            request.DurationMinutes,
            request.CorrectCount,
            request.IncorrectCount,
            request.EmptyCount,
            request.Notes);

        await handler.HandleAsync(command, cancellationToken);

        return Results.NoContent();
    }
}

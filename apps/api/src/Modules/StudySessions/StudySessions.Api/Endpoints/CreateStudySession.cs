using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Modules.StudySessions.Application.Commands.CreateStudySession;

namespace PersonalHub.Modules.StudySessions.Api.Endpoints;

internal sealed record CreateStudySessionRequest(
    ModuleType ModuleType,
    string SubjectId,
    string SubjectName,
    int DurationMinutes,
    int? CorrectCount,
    int? IncorrectCount,
    int? EmptyCount,
    int? TotalCount,
    string? Notes,
    DateTimeOffset? SessionDate = null,
    Guid? PlanBlockId = null);

internal sealed class CreateStudySessionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        CreateStudySessionRequest request,
        ICommandHandler<CreateStudySessionCommand, StudySessionResponse> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var command = new CreateStudySessionCommand(
            currentUser.Id,
            request.ModuleType,
            request.SubjectId,
            request.SubjectName,
            request.DurationMinutes,
            request.CorrectCount,
            request.IncorrectCount,
            request.EmptyCount,
            request.TotalCount,
            request.Notes,
            request.SessionDate,
            request.PlanBlockId);

        var created = await handler.HandleAsync(command, cancellationToken);

        return Results.Created($"/api/v1/sessions/{created.Id}", new { data = created });
    }
}

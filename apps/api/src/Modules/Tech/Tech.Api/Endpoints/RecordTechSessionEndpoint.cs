using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Commands.RecordTechSession;

namespace PersonalHub.Modules.Tech.Api.Endpoints;

internal sealed record RecordTechSessionRequest(
    Guid TopicId,
    string TopicTitle,
    int DurationMinutes,
    string? Notes);

internal sealed class RecordTechSessionEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) =>
        app.MapPost("/sessions", HandleAsync);

    private static async Task<IResult> HandleAsync(
        RecordTechSessionRequest request,
        ICommandHandler<RecordTechSessionCommand, Guid> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var sessionId = await handler.HandleAsync(
            new RecordTechSessionCommand(currentUser.Id, new TechTopicId(request.TopicId), request.TopicTitle, request.DurationMinutes, request.Notes),
            cancellationToken);

        return Results.Created(
            $"/api/v1/sessions/{sessionId}",
            new { data = new { id = sessionId }, message = "Tech session recorded successfully" });
    }
}

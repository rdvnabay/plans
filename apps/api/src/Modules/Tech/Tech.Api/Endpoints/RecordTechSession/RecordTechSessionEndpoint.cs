using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Tech.Application.Commands.RecordTechSession;

namespace PersonalHub.Modules.Tech.Api.Endpoints.RecordTechSession;

internal static class RecordTechSessionEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] RecordTechSessionRequest request,
        [FromServices] RecordTechSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var sessionId = await handler.HandleAsync(
            new RecordTechSessionCommand(
                currentUser.Id,
                request.TopicId,
                request.TopicTitle,
                request.DurationMinutes,
                request.Notes),
            cancellationToken);

        return Results.Created(
            $"/api/v1/sessions/{sessionId}",
            new
            {
                data = new { id = sessionId },
                message = "Tech session recorded successfully"
            });
    }
}
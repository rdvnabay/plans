using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopic;

namespace PersonalHub.Modules.Tech.Api.Endpoints.UpdateTechTopic;

internal static class UpdateTechTopicEndpoint
{
    internal static async Task<IResult> HandleAsync(
        string phaseId,
        string topicId,
        [FromBody] UpdateTechTopicRequest request,
        [FromServices] UpdateTechTopicCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var updated = await handler.HandleAsync(
            new UpdateTechTopicCommand(
                currentUser.Id,
                phaseId,
                topicId,
                request.Title,
                request.Tag ?? "dev",
                request.Order),
            cancellationToken);

        return Results.Ok(new { data = updated });
    }
}
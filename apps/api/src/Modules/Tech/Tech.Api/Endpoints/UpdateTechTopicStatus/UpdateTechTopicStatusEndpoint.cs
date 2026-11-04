using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopicStatus;

namespace PersonalHub.Modules.Tech.Api.Endpoints.UpdateTechTopicStatus;

internal static class UpdateTechTopicStatusEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] UpdateTechTopicStatusRequest request,
        [FromServices] UpdateTechTopicStatusCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new UpdateTechTopicStatusCommand(
                currentUser.Id,
                request.TopicId,
                request.Status),
            cancellationToken);

        return Results.Ok(new { message = "Topic status updated successfully" });
    }
}
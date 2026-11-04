using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Tech.Application.Commands.DeleteTechTopic;

namespace PersonalHub.Modules.Tech.Api.Endpoints.DeleteTechTopic;

internal static class DeleteTechTopicEndpoint
{
    internal static async Task<IResult> HandleAsync(
        string phaseId,
        string topicId,
        [Microsoft.AspNetCore.Mvc.FromServices] DeleteTechTopicCommandHandler handler,
        [Microsoft.AspNetCore.Mvc.FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteTechTopicCommand(currentUser.Id, phaseId, topicId),
            cancellationToken);

        return Results.NoContent();
    }
}
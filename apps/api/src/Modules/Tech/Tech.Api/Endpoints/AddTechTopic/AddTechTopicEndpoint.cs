using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Tech.Application.Commands.AddTechTopic;

namespace PersonalHub.Modules.Tech.Api.Endpoints.AddTechTopic;

internal static class AddTechTopicEndpoint
{
    internal static async Task<IResult> HandleAsync(
        string phaseId,
        [FromBody] AddTechTopicRequest request,
        [FromServices] AddTechTopicCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var created = await handler.HandleAsync(
            new AddTechTopicCommand(
                currentUser.Id,
                phaseId,
                request.Title,
                request.Tag ?? "dev",
                request.Order),
            cancellationToken);

        return Results.Created(
            "/api/v1/tech/roadmap",
            new { data = created });
    }
}
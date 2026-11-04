using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Tech.Application.Commands.AddTechResource;

namespace PersonalHub.Modules.Tech.Api.Endpoints.AddTechResource;

internal static class AddTechResourceEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] AddTechResourceRequest request,
        [FromServices] AddTechResourceCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new AddTechResourceCommand(
                currentUser.Id,
                request.TopicId,
                request.Title,
                request.Url,
                request.Type),
            cancellationToken);

        return Results.Created(
            "/api/v1/tech/roadmap",
            new { data = new { message = "Resource added successfully" } });
    }
}
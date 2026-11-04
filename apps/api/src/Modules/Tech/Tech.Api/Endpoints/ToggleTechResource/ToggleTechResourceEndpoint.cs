using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Tech.Application.Commands.ToggleTechResource;

namespace PersonalHub.Modules.Tech.Api.Endpoints.ToggleTechResource;

internal static class ToggleTechResourceEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid resourceId,
        [Microsoft.AspNetCore.Mvc.FromServices] ToggleTechResourceCommandHandler handler,
        [Microsoft.AspNetCore.Mvc.FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new ToggleTechResourceCommand(currentUser.Id, resourceId),
            cancellationToken);

        return Results.Ok(new { message = "Resource toggled successfully" });
    }
}
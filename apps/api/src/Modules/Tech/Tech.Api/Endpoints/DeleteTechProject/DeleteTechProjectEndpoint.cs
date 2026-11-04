using Microsoft.AspNetCore.Http;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Tech.Application.Commands.DeleteTechProject;

namespace PersonalHub.Modules.Tech.Api.Endpoints.DeleteTechProject;

internal static class DeleteTechProjectEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid projectId,
        [Microsoft.AspNetCore.Mvc.FromServices] DeleteTechProjectCommandHandler handler,
        [Microsoft.AspNetCore.Mvc.FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteTechProjectCommand(currentUser.Id, projectId),
            cancellationToken);

        return Results.NoContent();
    }
}
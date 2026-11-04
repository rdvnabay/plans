using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Tech.Application.Commands.AddTechProject;

namespace PersonalHub.Modules.Tech.Api.Endpoints.AddTechProject;

internal static class AddTechProjectEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] AddTechProjectRequest request,
        [FromServices] AddTechProjectCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var project = await handler.HandleAsync(
            new AddTechProjectCommand(
                currentUser.Id,
                request.Title,
                request.Description,
                request.RepoUrl,
                request.LiveUrl,
                request.TechStack),
            cancellationToken);

        return Results.Created(
            "/api/v1/tech/roadmap",
            new { data = project });
    }
}
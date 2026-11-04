using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Tech.Application.Queries.GetTechRoadmapSummary;

namespace PersonalHub.Modules.Tech.Api.Endpoints.GetTechRoadmap;

internal static class GetTechRoadmapEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromServices] GetTechRoadmapSummaryQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var summary = await handler.HandleAsync(
            new GetTechRoadmapSummaryQuery(currentUser.Id),
            cancellationToken);

        return Results.Ok(new { data = summary });
    }
}
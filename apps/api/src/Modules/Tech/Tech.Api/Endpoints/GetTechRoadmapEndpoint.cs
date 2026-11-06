using PersonalHub.Modules.Tech.Application.Contracts;
using PersonalHub.Modules.Tech.Application.Queries.GetTechRoadmapSummary;

namespace PersonalHub.Modules.Tech.Api.Endpoints;

internal sealed class GetTechRoadmapEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app) =>
        app.MapGet("/roadmap", HandleAsync);

    private static async Task<IResult> HandleAsync(
        IQueryHandler<GetTechRoadmapSummaryQuery, TechRoadmapSummaryDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var summary = await handler.HandleAsync(
            new GetTechRoadmapSummaryQuery(currentUser.Id),
            cancellationToken);

        return Results.Ok(new { data = summary });
    }
}

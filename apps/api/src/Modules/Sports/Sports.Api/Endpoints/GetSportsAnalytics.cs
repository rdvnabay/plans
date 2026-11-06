using Microsoft.AspNetCore.Mvc;
using PersonalHub.Modules.Sports.Application.Queries.GetSportsAnalytics;

namespace PersonalHub.Modules.Sports.Api.Endpoints;

internal sealed class GetSportsAnalyticsEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/analytics", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        IQueryHandler<GetSportsAnalyticsQuery, SportsAnalyticsResponse> handler,
        ICurrentUser currentUser,
        [FromQuery] AnalyticsTimeframe timeframe = AnalyticsTimeframe.Daily,
        CancellationToken cancellationToken = default)
    {
        var analytics = await handler.HandleAsync(
            new GetSportsAnalyticsQuery(currentUser.Id, timeframe),
            cancellationToken);

        return Results.Ok(new { data = analytics });
    }
}

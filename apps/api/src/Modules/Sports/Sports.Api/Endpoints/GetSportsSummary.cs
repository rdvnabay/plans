using PersonalHub.Modules.Sports.Application.Queries.GetSportsSummary;

namespace PersonalHub.Modules.Sports.Api.Endpoints;

internal sealed class GetSportsSummaryEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("", HandleAsync).WithName("GetSportsSummary");
    }

    private static async Task<IResult> HandleAsync(
        IQueryHandler<GetSportsSummaryQuery, SportsSummaryDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var summary = await handler.HandleAsync(
            new GetSportsSummaryQuery(currentUser.Id),
            cancellationToken);

        return Results.Ok(new { data = summary });
    }
}

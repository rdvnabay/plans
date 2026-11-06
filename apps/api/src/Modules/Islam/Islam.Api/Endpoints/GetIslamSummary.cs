using PersonalHub.Modules.Islam.Application.Contracts;
using PersonalHub.Modules.Islam.Application.Queries.GetIslamSummary;

namespace PersonalHub.Modules.Islam.Api.Endpoints;

internal sealed class GetIslamSummaryEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/summary", HandleAsync).WithName(IslamEndpoints.GetSummaryRouteName);
    }

    private static async Task<IResult> HandleAsync(
        IQueryHandler<GetIslamSummaryQuery, IslamSummaryDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new GetIslamSummaryQuery(currentUser.Id), cancellationToken);
        return TypedResults.Ok(new { data = result });
    }
}

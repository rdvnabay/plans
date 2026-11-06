using PersonalHub.Modules.Health.Application.Contracts;
using PersonalHub.Modules.Health.Application.Queries.GetHealthSummary;

namespace PersonalHub.Modules.Health.Api.Endpoints;

internal sealed class GetHealthSummaryEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("", HandleAsync)
            .WithName("GetHealthSummary");
    }

    private static async Task<IResult> HandleAsync(
        DateOnly? from,
        DateOnly? to,
        IQueryHandler<GetHealthSummaryQuery, HealthSummaryDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var summary = await handler.HandleAsync(
            new GetHealthSummaryQuery(currentUser.Id, from, to),
            cancellationToken);

        return TypedResults.Ok(new { data = summary });
    }
}

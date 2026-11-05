using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application.Queries.GetLibrarySummary;

namespace PersonalHub.Modules.Books.Api.Endpoints;

internal sealed class GetLibrarySummaryEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("", HandleAsync).WithName("GetLibrarySummary");
    }

    private static async Task<IResult> HandleAsync(
        GetLibrarySummaryQueryHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var summary = await handler.HandleAsync(new GetLibrarySummaryQuery(currentUser.Id), cancellationToken);
        return TypedResults.Ok(new { data = summary });
    }
}

using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Islam.Application.Queries.GetIslamSummary;

namespace PersonalHub.Modules.Islam.Api.Endpoints.GetIslamSummary;

internal static class GetIslamSummaryEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromServices] GetIslamSummaryQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new GetIslamSummaryQuery(currentUser.Id),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}

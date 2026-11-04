using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application.Queries.GetLibrarySummary;

namespace PersonalHub.Modules.Books.Api.Endpoints.GetLibrarySummary;

internal static class GetLibrarySummaryEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromServices] GetLibrarySummaryQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var summary = await handler.HandleAsync(new GetLibrarySummaryQuery(currentUser.Id), cancellationToken);
        return Results.Ok(new { data = summary });
    }
}

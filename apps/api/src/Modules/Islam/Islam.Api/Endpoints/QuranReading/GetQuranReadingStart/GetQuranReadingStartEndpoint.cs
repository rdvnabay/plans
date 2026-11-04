using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReadingStart;

namespace PersonalHub.Modules.Islam.Api.Endpoints.QuranReading.GetQuranReadingStart;

internal static class GetQuranReadingStartEndpoint
{
    internal static async Task<IResult> HandleAsync(
        DateOnly date,
        [FromServices] GetQuranReadingStartQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new GetQuranReadingStartQuery(currentUser.Id, date),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}

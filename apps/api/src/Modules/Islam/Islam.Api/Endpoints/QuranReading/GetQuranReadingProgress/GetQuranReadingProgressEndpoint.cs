using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReadingProgress;

namespace PersonalHub.Modules.Islam.Api.Endpoints.QuranReading.GetQuranReadingProgress;

internal static class GetQuranReadingProgressEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromServices] GetQuranReadingProgressQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new GetQuranReadingProgressQuery(currentUser.Id),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}

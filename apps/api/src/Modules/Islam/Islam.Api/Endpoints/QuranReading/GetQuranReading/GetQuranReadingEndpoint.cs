using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReading;

namespace PersonalHub.Modules.Islam.Api.Endpoints.QuranReading.GetQuranReading;

internal static class GetQuranReadingEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [AsParameters] GetQuranReadingRequest request,
        [FromServices] GetQuranReadingQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new GetQuranReadingQuery(currentUser.Id, request.From, request.To),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}

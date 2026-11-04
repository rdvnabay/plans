using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Islam.Application.Commands.RecordQuranReadingProgress;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Api.Endpoints.QuranReading.RecordQuranReadingProgress;

internal static class RecordQuranReadingProgressEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] RecordQuranReadingRequest request,
        [FromServices] RecordQuranReadingProgressCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new RecordQuranReadingProgressCommand(currentUser.Id, request),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}

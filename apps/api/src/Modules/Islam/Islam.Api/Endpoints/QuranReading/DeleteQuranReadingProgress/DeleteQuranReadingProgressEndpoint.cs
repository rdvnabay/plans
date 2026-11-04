using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Islam.Application.Commands.DeleteQuranReadingProgress;

namespace PersonalHub.Modules.Islam.Api.Endpoints.QuranReading.DeleteQuranReadingProgress;

internal static class DeleteQuranReadingProgressEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid readingId,
        [FromServices] DeleteQuranReadingProgressCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var deleted = await handler.HandleAsync(
            new DeleteQuranReadingProgressCommand(currentUser.Id, readingId),
            cancellationToken);

        return deleted ? Results.NoContent() : Results.NotFound();
    }
}

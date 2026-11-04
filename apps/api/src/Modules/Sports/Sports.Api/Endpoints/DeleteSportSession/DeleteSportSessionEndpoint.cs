using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Sports.Application.Commands.DeleteSportSession;

namespace PersonalHub.Modules.Sports.Api.Endpoints.DeleteSportSession;

internal static class DeleteSportSessionEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromServices] DeleteSportSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteSportSessionCommand(currentUser.Id, id),
            cancellationToken);

        return Results.NoContent();
    }
}
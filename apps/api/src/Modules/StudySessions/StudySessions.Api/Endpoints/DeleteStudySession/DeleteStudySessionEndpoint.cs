using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.StudySessions.Application.Commands.DeleteStudySession;

namespace PersonalHub.Modules.StudySessions.Api.Endpoints.DeleteStudySession;

internal static class DeleteStudySessionEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid id,
        [FromServices] DeleteStudySessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteStudySessionCommand(currentUser.Id, id),
            cancellationToken);

        return Results.NoContent();
    }
}
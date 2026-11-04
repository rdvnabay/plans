using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Islam.Application.Commands.DeleteIslamNote;

namespace PersonalHub.Modules.Islam.Api.Endpoints.DeleteIslamNote;

internal static class DeleteIslamNoteEndpoint
{
    internal static async Task<IResult> HandleAsync(
        Guid noteId,
        [FromServices] DeleteIslamNoteCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteIslamNoteCommand(currentUser.Id, noteId),
            cancellationToken);

        return Results.NoContent();
    }
}

using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Books.Application.Commands.DeleteReadingSession;

namespace PersonalHub.Modules.Books.Api.Endpoints.DeleteReadingSession;

internal static class DeleteReadingSessionEndpoint
{
    /// <summary>Kitabın bir günlük okuma kaydını siler; kalınan sayfa kalan kayıtlara göre geri çekilir.</summary>
    internal static async Task<IResult> HandleAsync(
        Guid id,
        Guid sessionId,
        [FromServices] DeleteReadingSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new DeleteReadingSessionCommand(currentUser.Id, id, sessionId), cancellationToken);
        return Results.NoContent();
    }
}

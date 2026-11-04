using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Islam.Application.Commands.RecordIslamSession;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Api.Endpoints.RecordIslamSession;

internal static class RecordIslamSessionEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] CreateIslamSessionRequest request,
        [FromServices] RecordIslamSessionCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var sessionId = await handler.HandleAsync(
            new RecordIslamSessionCommand(currentUser.Id, request),
            cancellationToken);

        return Results.Created(
            $"/api/v1/sessions/{sessionId}",
            new
            {
                data = new { id = sessionId },
                message = "Islam study session recorded successfully"
            });
    }
}

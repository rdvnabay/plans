using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Islam.Application.Commands.AddIslamNote;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Api.Endpoints.AddIslamNote;

internal static class AddIslamNoteEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] CreateIslamNoteRequest request,
        [FromServices] AddIslamNoteCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new AddIslamNoteCommand(currentUser.Id, request),
            cancellationToken);

        return Results.Created(
            $"/api/v1/islam/topics/{request.TopicId}/notes",
            new { data = result });
    }
}

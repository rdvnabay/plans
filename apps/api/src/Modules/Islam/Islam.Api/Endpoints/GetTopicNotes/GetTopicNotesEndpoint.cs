using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Islam.Application.Queries.GetTopicNotes;

namespace PersonalHub.Modules.Islam.Api.Endpoints.GetTopicNotes;

internal static class GetTopicNotesEndpoint
{
    internal static async Task<IResult> HandleAsync(
        string topicId,
        [FromServices] GetTopicNotesQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new GetTopicNotesQuery(currentUser.Id, topicId),
            cancellationToken);

        return Results.Ok(new { data = result });
    }
}

using PersonalHub.Modules.Islam.Application.Contracts;
using PersonalHub.Modules.Islam.Application.Queries.GetTopicNotes;

namespace PersonalHub.Modules.Islam.Api.Endpoints;

internal sealed class GetTopicNotesEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapGet("/topics/{topicId}/notes", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        string topicId,
        IQueryHandler<GetTopicNotesQuery, IReadOnlyList<IslamNoteDto>> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(new GetTopicNotesQuery(currentUser.Id, topicId), cancellationToken);
        return TypedResults.Ok(new { data = result });
    }
}

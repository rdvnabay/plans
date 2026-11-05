using PersonalHub.Modules.Islam.Application.Commands.AddIslamNote;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Api.Endpoints;

internal sealed record AddIslamNoteRequest(string TopicId, string Title, string Content, string? ReferenceSource);

internal sealed class AddIslamNoteEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/notes", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        AddIslamNoteRequest request,
        AddIslamNoteCommandHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new AddIslamNoteCommand(currentUser.Id, new CreateIslamNoteRequest(request.TopicId, request.Title, request.Content, request.ReferenceSource)),
            cancellationToken);

        return TypedResults.Created($"/api/v1/islam/topics/{request.TopicId}/notes", new { data = result });
    }
}

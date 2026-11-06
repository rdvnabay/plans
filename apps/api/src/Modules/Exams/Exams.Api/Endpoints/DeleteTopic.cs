using System.Security.Claims;
using PersonalHub.Modules.Exams.Application.Commands.DeleteTopic;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed class DeleteTopicEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapDelete("/subjects/{subjectId}/topics/{topicId}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        string subjectId,
        string topicId,
        ICommandHandler<DeleteExamTopicCommand> handler,
        ICurrentUser currentUser,
        ClaimsPrincipal user,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new DeleteExamTopicCommand(subjectId, topicId, currentUser.Id, user.IsInRole("Administrator")),
            cancellationToken);

        return TypedResults.NoContent();
    }
}

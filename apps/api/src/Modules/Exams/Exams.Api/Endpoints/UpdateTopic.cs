using System.Security.Claims;
using PersonalHub.Modules.Exams.Application.Commands.UpdateTopic;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed record UpdateTopicRequest(string Name, int Order = 1);

internal sealed class UpdateTopicEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPut("/subjects/{subjectId}/topics/{topicId}", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        string subjectId,
        string topicId,
        UpdateTopicRequest request,
        UpdateExamTopicCommandHandler handler,
        ICurrentUser currentUser,
        ClaimsPrincipal user,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new(
                subjectId,
                topicId,
                currentUser.Id,
                user.IsInRole("Administrator"),
                request.Name,
                request.Order),
            cancellationToken);

        return TypedResults.Ok(new { data = result });
    }
}

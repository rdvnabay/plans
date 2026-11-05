using PersonalHub.Modules.Exams.Application.Commands.AddTopic;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed record AddTopicRequest(string Name, int Order = 1);

internal sealed class AddTopicEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/subjects/{subjectId}/topics", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        string subjectId,
        AddTopicRequest request,
        AddExamTopicCommandHandler handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var (type, topic) = await handler.HandleAsync(
            new(subjectId, currentUser.Id, request.Name, request.Order),
            cancellationToken);

        return TypedResults.CreatedAtRoute(
            new { data = topic },
            ExamsEndpoints.CurriculumRoute,
            new { type });
    }
}

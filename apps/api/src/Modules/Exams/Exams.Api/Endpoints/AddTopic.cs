using PersonalHub.Modules.Exams.Application.Commands.AddTopic;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed record AddTopicRequest(string Name, int Order = 1);

internal sealed class AddTopicEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/subjects/{subjectId}/topics", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        Guid subjectId,
        AddTopicRequest request,
        ICommandHandler<AddExamTopicCommand, AddExamTopicResult> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var result = await handler.HandleAsync(
            new AddExamTopicCommand(subjectId, currentUser.Id, request.Name, request.Order),
            cancellationToken);

        return TypedResults.CreatedAtRoute(
            new { data = result.Topic },
            ExamsEndpoints.CurriculumRoute,
            new { type = result.ExamType.ToString().ToLowerInvariant() });
    }
}

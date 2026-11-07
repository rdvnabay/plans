using PersonalHub.Modules.Exams.Application.Commands.CreateMockExam;
using PersonalHub.Modules.Exams.Application.Contracts;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints;

internal sealed record CreateMockExamRequest(
    ExamType ExamType,
    MockExamScope Scope,
    string Title,
    DateTime TakenAt,
    int DurationMinutes,
    string? Notes,
    string? StudyNotes,
    string? ReviewTopics,
    List<CreateMockExamResultRequest> Results);

internal sealed record CreateMockExamResultRequest(
    Guid SubjectId,
    string SubjectName,
    Guid? TopicId,
    string? TopicName,
    int CorrectCount,
    int IncorrectCount,
    int EmptyCount,
    int DurationMinutes,
    string? Notes);

internal sealed class CreateMockExamEndpoint : IEndpoint
{
    public void MapEndpoint(IEndpointRouteBuilder app)
    {
        app.MapPost("/mock-exams", HandleAsync);
    }

    private static async Task<IResult> HandleAsync(
        CreateMockExamRequest request,
        ICommandHandler<CreateMockExamCommand, MockExamDto> handler,
        ICurrentUser currentUser,
        CancellationToken cancellationToken)
    {
        var input = new CreateMockExamInput(
            request.ExamType,
            request.Scope,
            request.Title,
            request.TakenAt,
            request.DurationMinutes,
            request.Notes,
            request.StudyNotes,
            request.ReviewTopics,
            request.Results.Select(result => new MockExamResultInput(
                result.SubjectId,
                result.SubjectName,
                result.TopicId,
                result.TopicName,
                result.CorrectCount,
                result.IncorrectCount,
                result.EmptyCount,
                result.DurationMinutes,
                result.Notes)).ToList());

        var result = await handler.HandleAsync(
            new CreateMockExamCommand(currentUser.Id, input),
            cancellationToken);

        return TypedResults.CreatedAtRoute(
            new { data = result },
            ExamsEndpoints.MockExamsRoute,
            new { type = result.ExamType.ToString().ToLowerInvariant() });
    }
}

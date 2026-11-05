using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Exams.Application.Commands.CreateMockExam;
using PersonalHub.Modules.Exams.Application.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints.CreateMockExam;

internal static class CreateMockExamEndpoint
{
    internal static async Task<IResult> HandleAsync(
        [FromBody] CreateMockExamRequest request,
        [FromServices] CreateMockExamCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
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
            request.Results
                .Select(result => new MockExamResultInput(
                    result.SubjectId,
                    result.SubjectName,
                    result.TopicId,
                    result.TopicName,
                    result.CorrectCount,
                    result.IncorrectCount,
                    result.EmptyCount,
                    result.DurationMinutes,
                    result.Notes))
                .ToList());

        var command = new CreateMockExamCommand(currentUser.Id, input);
        var result = await handler.HandleAsync(command, cancellationToken);

        return Results.CreatedAtRoute(
            ExamsEndpoints.MockExamsRoute,
            new { type = result.ExamType },
            new { data = result });
    }
}

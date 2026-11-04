using PersonalHub.Modules.Exams.Application.Commands.CreateMockExam;
using PersonalHub.Modules.Exams.Application.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints.CreateMockExam;

internal static class CreateMockExamMapping
{
    internal static CreateMockExamCommand ToCommand(
        this CreateMockExamRequest request,
        string userId)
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
            request.Results);

        return new CreateMockExamCommand(userId, input);
    }
}
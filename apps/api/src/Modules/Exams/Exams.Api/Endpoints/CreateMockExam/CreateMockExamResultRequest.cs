namespace PersonalHub.Modules.Exams.Api.Endpoints.CreateMockExam;

public sealed record CreateMockExamResultRequest(
    string SubjectId,
    string SubjectName,
    string? TopicId,
    string? TopicName,
    int CorrectCount,
    int IncorrectCount,
    int EmptyCount,
    int DurationMinutes,
    string? Notes);

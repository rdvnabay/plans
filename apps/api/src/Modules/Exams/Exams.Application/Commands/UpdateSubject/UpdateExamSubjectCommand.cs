namespace PersonalHub.Modules.Exams.Application.Commands.UpdateSubject;

public sealed record UpdateExamSubjectCommand(string SubjectId, string UserId, string Name, string? Icon);

namespace PersonalHub.Application.Modules.Exams.Commands.UpdateSubject;

public sealed record UpdateExamSubjectCommand(string SubjectId, string UserId, string Name, string? Icon);

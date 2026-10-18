using PersonalHub.Domain.Exams;

namespace PersonalHub.Application.Modules.Exams.Commands.AddSubject;

public sealed record AddExamSubjectCommand(ExamType ExamType, string Name, string? Icon);

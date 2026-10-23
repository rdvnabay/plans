using PersonalHub.Application.Modules.Exams.Contracts;

namespace PersonalHub.Application.Modules.Exams.Commands.CreateMockExam;

public sealed record CreateMockExamCommand(string UserId, CreateMockExamRequest Request);

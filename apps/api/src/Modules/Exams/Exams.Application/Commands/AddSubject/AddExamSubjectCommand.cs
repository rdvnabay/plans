using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Commands.AddSubject;

public sealed record AddExamSubjectCommand(ExamType ExamType, string Name, string? Icon) : ICommand<ExamSubjectDto>;

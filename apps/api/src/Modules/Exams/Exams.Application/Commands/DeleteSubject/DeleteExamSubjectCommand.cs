using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Exams.Application.Commands.DeleteSubject;

public sealed record DeleteExamSubjectCommand(Guid SubjectId) : ICommand;

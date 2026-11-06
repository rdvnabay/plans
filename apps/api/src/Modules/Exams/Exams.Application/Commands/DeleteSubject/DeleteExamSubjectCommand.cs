using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.Exams.Application.Commands.DeleteSubject;

public sealed record DeleteExamSubjectCommand(string SubjectId) : ICommand;

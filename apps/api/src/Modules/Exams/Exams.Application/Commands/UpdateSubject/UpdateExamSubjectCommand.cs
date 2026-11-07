using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Commands.UpdateSubject;

public sealed record UpdateExamSubjectCommand(Guid SubjectId, string? UserId, string Name, string? Icon) : ICommand<ExamSubjectDto>;

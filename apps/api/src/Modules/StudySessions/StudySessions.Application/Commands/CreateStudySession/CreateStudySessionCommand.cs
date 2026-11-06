using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Modules.StudySessions.Application.Contracts;

namespace PersonalHub.Modules.StudySessions.Application.Commands.CreateStudySession;

public sealed record CreateStudySessionCommand(
    string UserId,
    ModuleType ModuleType,
    string SubjectId,
    string SubjectName,
    int DurationMinutes,
    int? CorrectCount,
    int? IncorrectCount,
    int? EmptyCount,
    int? TotalCount,
    string? Notes,
    DateTimeOffset? SessionDate = null,
    // Karşılanan günlük plan bloğu; eski istemciler göndermez.
    Guid? PlanBlockId = null) : ICommand<StudySessionResponse>;

using PersonalHub.BuildingBlocks.Domain.SharedKernel;

namespace PersonalHub.Modules.StudySessions.Api.Contracts;

public sealed record CreateStudySessionRequest(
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
    Guid? PlanBlockId = null);

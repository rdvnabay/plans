using PersonalHub.BuildingBlocks.Domain.SharedKernel;

namespace PersonalHub.Modules.StudySessions.Api.Endpoints.CreateStudySession;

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
    Guid? PlanBlockId = null);
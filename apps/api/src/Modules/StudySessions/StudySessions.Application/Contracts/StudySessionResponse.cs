using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Modules.StudySessions.Application.Contracts;

/// <summary>
/// Günlük kaydının HTTP yanıtı. Alanlar <see cref="StudySession"/> ile birebir eşleşir; böylece entity
/// doğrudan serileştirilmediği hâlde istemcinin gördüğü JSON değişmez.
/// </summary>
public sealed record StudySessionResponse(
    Guid Id,
    string UserId,
    ModuleType ModuleType,
    string SubjectId,
    string SubjectName,
    int DurationMinutes,
    int? CorrectCount,
    int? IncorrectCount,
    int? EmptyCount,
    int? TotalCount,
    int? StartPage,
    int? EndPage,
    int? ReadingCycleNumber,
    string? Notes,
    Guid? SourceRecordId,
    Guid? PlanBlockId,
    DateTime CreatedAt,
    DateTime UpdatedAt);

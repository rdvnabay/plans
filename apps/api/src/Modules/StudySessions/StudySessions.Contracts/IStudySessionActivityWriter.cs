namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>
/// Write operations for activities owned by other modules.
/// Implementations stage changes only; the shared unit of work persists them.
/// </summary>
public interface IStudySessionActivityWriter
{
    Guid Add(StudySessionActivityDraft activity);

    Task<StudySessionActivity?> GetBySourceAsync(
        string userId,
        Guid sourceRecordId,
        CancellationToken cancellationToken = default);

    Task UpdateSportSessionAsync(
        string userId,
        Guid sourceRecordId,
        string branch,
        int durationMinutes,
        string? notes,
        DateTime sessionDate,
        DateTime updatedAt,
        CancellationToken cancellationToken = default);

    Task RemoveBySourceAsync(
        string userId,
        Guid sourceRecordId,
        CancellationToken cancellationToken = default);
}

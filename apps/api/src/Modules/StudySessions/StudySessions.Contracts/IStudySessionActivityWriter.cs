namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>
/// Writes activity mirrors in the caller's current unit of work. Implementations must not save changes.
/// </summary>
public interface IStudySessionActivityWriter
{
    void Add(StudySessionActivityDraft activity);

    Task SyncSportActivityAsync(
        string userId,
        Guid sportSessionId,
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

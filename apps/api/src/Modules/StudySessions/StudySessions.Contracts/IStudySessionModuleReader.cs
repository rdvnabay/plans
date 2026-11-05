namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>
/// Provides read-only activity data for a specific consuming module.
/// </summary>
public interface IStudySessionModuleReader
{
    Task<IReadOnlyList<StudySessionModuleEntry>> GetByModuleAsync(
        string userId,
        StudySessionModule module,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<StudySessionModuleEntry>> GetByModuleSinceAsync(
        string userId,
        StudySessionModule module,
        DateTime sinceUtc,
        CancellationToken cancellationToken = default);
}

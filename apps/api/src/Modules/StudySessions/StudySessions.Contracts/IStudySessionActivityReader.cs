namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>Reads activity records belonging to a specific feature module.</summary>
public interface IStudySessionActivityReader
{
    Task<IReadOnlyList<StudySessionRecord>> GetByModuleAsync(
        string userId,
        StudySessionModule module,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<StudySessionRecord>> GetByModuleSinceAsync(
        string userId,
        StudySessionModule module,
        DateTime sinceUtc,
        CancellationToken cancellationToken = default);
}

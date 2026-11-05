namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>
/// Read-only activity history used by Goals to calculate progress.
/// </summary>
public interface IStudySessionGoalProgressReader
{
    Task<IReadOnlyList<StudySessionActivity>> GetAllAsync(
        string userId,
        CancellationToken cancellationToken = default);
}

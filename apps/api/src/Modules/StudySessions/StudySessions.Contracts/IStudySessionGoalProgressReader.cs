namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>Provides only the activity fields required to calculate goal progress.</summary>
public interface IStudySessionGoalProgressReader
{
    Task<IReadOnlyList<GoalStudySessionRecord>> GetGoalProgressSessionsAsync(
        string userId,
        CancellationToken cancellationToken = default);
}

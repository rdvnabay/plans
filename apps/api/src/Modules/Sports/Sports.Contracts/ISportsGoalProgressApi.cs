namespace PersonalHub.Modules.Sports.Contracts;

/// <summary>Read-only sports data exposed to the Goals module.</summary>
public interface ISportsGoalProgressApi
{
    Task<IReadOnlyCollection<GoalSportSession>> GetSessionsAsync(string userId, CancellationToken cancellationToken = default);
}

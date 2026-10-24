namespace PersonalHub.Modules.Sports.Contracts;

/// <summary>The sports-session data needed to calculate a user's goal progress.</summary>
public sealed record GoalSportSession(string UserId, int DurationMinutes, DateTime SessionDate);

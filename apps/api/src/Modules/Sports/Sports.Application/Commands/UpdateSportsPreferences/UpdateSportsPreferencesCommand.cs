namespace PersonalHub.Modules.Sports.Application.Commands.UpdateSportsPreferences;

public sealed record UpdateSportsPreferencesCommand(string UserId, int? WeeklyMinutesGoal, IReadOnlyCollection<SportsPlanPreference> Plans);

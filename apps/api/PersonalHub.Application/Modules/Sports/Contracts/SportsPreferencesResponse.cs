namespace PersonalHub.Application.Modules.Sports.Contracts;

public sealed record SportsPreferencesResponse(
    int? WeeklyMinutesGoal,
    IReadOnlyList<SportPlanPreferenceResponse> Plans);

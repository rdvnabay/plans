namespace PersonalHub.Modules.Sports.Application.Contracts;

public sealed record SportsPreferencesResponse(
    int? WeeklyMinutesGoal,
    IReadOnlyList<SportPlanPreferenceResponse> Plans);

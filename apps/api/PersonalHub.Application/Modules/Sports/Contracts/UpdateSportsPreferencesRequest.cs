namespace PersonalHub.Application.Modules.Sports.Contracts;

public sealed record UpdateSportsPreferencesRequest(
    int? WeeklyMinutesGoal,
    IReadOnlyList<SportPlanPreferenceResponse> Plans);

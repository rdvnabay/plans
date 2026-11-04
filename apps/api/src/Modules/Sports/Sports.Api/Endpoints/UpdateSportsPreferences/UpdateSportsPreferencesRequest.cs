using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Api.Endpoints.UpdateSportsPreferences;

public sealed record UpdateSportsPreferencesRequest(
    int? WeeklyMinutesGoal,
    IReadOnlyList<SportPlanPreferenceResponse> Plans);
using PersonalHub.Modules.Sports.Application.Contracts;
namespace PersonalHub.Modules.Sports.Api.Contracts;

public sealed record UpdateSportsPreferencesRequest(
    int? WeeklyMinutesGoal,
    IReadOnlyList<SportPlanPreferenceResponse> Plans);

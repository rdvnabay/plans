using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Application.Commands.UpdateSportsPreferences;

public sealed record UpdateSportsPreferencesCommand(
    string UserId,
    int? WeeklyMinutesGoal,
    IReadOnlyCollection<SportsPlanPreference> Plans) : ICommand<SportsPreferencesResponse?>;

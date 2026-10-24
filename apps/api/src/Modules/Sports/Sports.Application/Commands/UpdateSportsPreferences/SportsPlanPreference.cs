namespace PersonalHub.Modules.Sports.Application.Commands.UpdateSportsPreferences;

public sealed record SportsPlanPreference(string Id, string Branch, IReadOnlyList<int> Weekdays, int? Minutes);

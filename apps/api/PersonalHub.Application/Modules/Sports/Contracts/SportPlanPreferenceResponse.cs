namespace PersonalHub.Application.Modules.Sports.Contracts;

public sealed record SportPlanPreferenceResponse(
    string Id,
    string Branch,
    IReadOnlyList<int> Weekdays,
    int? Minutes);

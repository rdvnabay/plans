namespace PersonalHub.Modules.Sports.Application.Contracts;

public sealed record SportPlanPreferenceResponse(
    string Id,
    string Branch,
    IReadOnlyList<int> Weekdays,
    int? Minutes);

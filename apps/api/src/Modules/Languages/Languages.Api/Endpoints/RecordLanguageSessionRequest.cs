namespace PersonalHub.Modules.Languages.Api.Endpoints;

public sealed record RecordLanguageSessionRequest(
    int DurationMinutes,
    string ActivityType,
    string? Notes,
    DateTimeOffset? SessionDate = null,
    Guid? PlanBlockId = null);

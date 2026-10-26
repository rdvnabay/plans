namespace PersonalHub.Modules.Languages.Application.Abstractions;

/// <summary>Session handed to the Activity adapter; Activity-specific fields stay behind the port.</summary>
public sealed record LanguagesActivitySession(
    string UserId,
    string LanguageCode,
    string ActivityType,
    int DurationMinutes,
    string? Notes,
    Guid? PlanBlockId,
    DateTimeOffset? SessionDate);

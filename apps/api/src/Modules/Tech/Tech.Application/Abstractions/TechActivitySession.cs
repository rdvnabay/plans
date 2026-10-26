namespace PersonalHub.Modules.Tech.Application.Abstractions;

/// <summary>Session handed to the Activity adapter; Activity-specific fields stay behind the port.</summary>
public sealed record TechActivitySession(
    string UserId,
    string TopicId,
    string TopicTitle,
    int DurationMinutes,
    string? Notes);

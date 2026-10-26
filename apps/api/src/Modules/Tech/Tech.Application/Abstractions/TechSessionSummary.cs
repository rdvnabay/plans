namespace PersonalHub.Modules.Tech.Application.Abstractions;

/// <summary>Per-session read model the roadmap summary needs; no Activity identity leaks in.</summary>
public sealed record TechSessionSummary(string TopicId, int DurationMinutes);

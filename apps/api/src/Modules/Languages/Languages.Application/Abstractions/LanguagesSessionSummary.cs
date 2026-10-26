namespace PersonalHub.Modules.Languages.Application.Abstractions;

/// <summary>Per-session read model the profile summary needs; no Activity identity leaks in.</summary>
public sealed record LanguagesSessionSummary(string LanguageCode, int DurationMinutes);

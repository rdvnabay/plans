namespace PersonalHub.Application.Modules.UserPreferences.Contracts;

public sealed record UpdateUserTimeZoneRequest(string TimeZoneId);
public sealed record UserPreferencesResponse(string TimeZoneId);
public sealed record ExamPreparationPreferencesResponse(string ExamType, decimal? TargetNet, DateOnly? ExamDate);
public sealed record UpdateExamPreparationPreferencesRequest(string ExamType, decimal? TargetNet, DateOnly? ExamDate);

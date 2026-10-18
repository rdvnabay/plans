namespace PersonalHub.Application.Modules.UserPreferences.Contracts;

public sealed record ExamPreparationPreferencesResponse(string ExamType, decimal? TargetNet, DateOnly? ExamDate);

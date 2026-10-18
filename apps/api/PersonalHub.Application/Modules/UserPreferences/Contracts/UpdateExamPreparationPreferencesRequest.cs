namespace PersonalHub.Application.Modules.UserPreferences.Contracts;

public sealed record UpdateExamPreparationPreferencesRequest(string ExamType, decimal? TargetNet, DateOnly? ExamDate);

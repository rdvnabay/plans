namespace PersonalHub.Modules.Users.Application.Contracts;

public sealed record ExamPreparationPreferencesResponse(string ExamType, decimal? TargetNet, DateOnly? ExamDate);

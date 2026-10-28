namespace PersonalHub.Modules.Users.Api.Contracts;

public sealed record UpdateExamPreparationPreferencesRequest(string ExamType, decimal? TargetNet, DateOnly? ExamDate);

namespace PersonalHub.Modules.Users.Application.Commands.UpdateExamPreparation;

public sealed record UpdateExamPreparationPreferencesCommand(string UserId, string ExamType, decimal? TargetNet, DateOnly? ExamDate);

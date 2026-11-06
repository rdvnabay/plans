using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Users.Application.Contracts;

namespace PersonalHub.Modules.Users.Application.Commands.UpdateExamPreparation;

public sealed record UpdateExamPreparationPreferencesCommand(
    string UserId,
    string ExamType,
    decimal? TargetNet,
    DateOnly? ExamDate) : ICommand<ExamPreparationPreferencesResponse?>;

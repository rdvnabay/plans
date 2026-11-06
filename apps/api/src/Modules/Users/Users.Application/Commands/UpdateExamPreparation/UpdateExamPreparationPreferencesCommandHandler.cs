using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Users.Application.Abstractions;
using PersonalHub.Modules.Users.Application.Contracts;

namespace PersonalHub.Modules.Users.Application.Commands.UpdateExamPreparation;

internal sealed class UpdateExamPreparationPreferencesCommandHandler(
    IUserPreferencesRepository repository) : ICommandHandler<UpdateExamPreparationPreferencesCommand, ExamPreparationPreferencesResponse?>
{
    public async Task<ExamPreparationPreferencesResponse?> HandleAsync(
        UpdateExamPreparationPreferencesCommand command,
        CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(command.UserId, out var userId))
        {
            return null;
        }

        var updated = await repository.UpdateExamPreparationAsync(
            userId,
            command.ExamType,
            command.TargetNet,
            command.ExamDate,
            cancellationToken);

        return updated
            ? new ExamPreparationPreferencesResponse(command.ExamType, command.TargetNet, command.ExamDate)
            : null;
    }
}

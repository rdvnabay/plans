using PersonalHub.Application.Modules.UserPreferences.Abstractions;
using PersonalHub.Application.Modules.UserPreferences.Contracts;

namespace PersonalHub.Application.Modules.UserPreferences.Commands.UpdateExamPreparation;

public sealed class UpdateExamPreparationPreferencesCommandHandler(IUserPreferencesRepository repository)
{
    public async Task<ExamPreparationPreferencesResponse?> HandleAsync(UpdateExamPreparationPreferencesCommand command, CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(command.UserId, out var userId)) return null;
        var updated = await repository.UpdateExamPreparationAsync(userId, command.Request, cancellationToken);
        return updated
            ? new ExamPreparationPreferencesResponse(command.Request.ExamType, command.Request.TargetNet, command.Request.ExamDate)
            : null;
    }
}

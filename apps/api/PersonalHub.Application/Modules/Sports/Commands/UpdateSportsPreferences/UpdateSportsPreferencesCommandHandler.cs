using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Sports.Abstractions;
using PersonalHub.Application.Modules.Sports.Contracts;

namespace PersonalHub.Application.Modules.Sports.Commands.UpdateSportsPreferences;

public sealed class UpdateSportsPreferencesCommandHandler(ISportsPreferencesRepository repository, IUnitOfWork unitOfWork)
{
    public async Task<SportsPreferencesResponse?> HandleAsync(UpdateSportsPreferencesCommand command, CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(command.UserId, out var userId)) return null;
        var updated = await repository.UpdateAsync(userId, command.Request, cancellationToken);
        if (!updated) return null;

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return new SportsPreferencesResponse(command.Request.WeeklyMinutesGoal, command.Request.Plans);
    }
}

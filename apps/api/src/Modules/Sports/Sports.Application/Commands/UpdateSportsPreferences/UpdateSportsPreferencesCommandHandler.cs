using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Application.Commands.UpdateSportsPreferences;

internal sealed class UpdateSportsPreferencesCommandHandler(ISportsPreferencesRepository repository, IUnitOfWork unitOfWork)
{
    public async Task<SportsPreferencesResponse?> HandleAsync(UpdateSportsPreferencesCommand command, CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(command.UserId, out var userId)) return null;
        var updated = await repository.UpdateAsync(userId, command.WeeklyMinutesGoal, command.Plans.Select(plan => new SportPlanPreferenceResponse(plan.Id, plan.Branch, plan.Weekdays, plan.Minutes)).ToArray(), cancellationToken);
        if (!updated) return null;

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return new SportsPreferencesResponse(command.WeeklyMinutesGoal, command.Plans.Select(plan => new SportPlanPreferenceResponse(plan.Id, plan.Branch, plan.Weekdays, plan.Minutes)).ToList());
    }
}

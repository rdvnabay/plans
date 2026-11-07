using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.DailyTimeline.Application.Internal;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.DeleteDailyTimelineActivity;

internal sealed class DeleteDailyTimelineActivityCommandHandler(
    DailyTimelineDayOperations operations) : ICommandHandler<DeleteDailyTimelineActivityCommand>
{
    public async Task HandleAsync(
        DeleteDailyTimelineActivityCommand command,
        CancellationToken cancellationToken = default)
    {
        var (day, isNew, now) = await operations.LoadAsync(command.UserId, command.Date, cancellationToken);

        if (!day.RemoveActivity(new DailyTimelineActivityId(command.ActivityId), now))
        {
            var instance = await operations.FindPendingInstanceAsync(command.UserId, command.Date, day, command.ActivityId, cancellationToken)
                ?? throw new UseCaseException(DailyTimelineErrors.ActivityNotFound);

            day.MarkRecurringHandled([instance.RecurringPlanId!.Value]);
        }

        await operations.SaveAsync(command.UserId, command.Date, day, isNew, cancellationToken);
    }
}

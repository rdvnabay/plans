using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.DailyTimeline.Application.Errors;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;

internal sealed class DeleteDailyTimelineActivityCommandHandler(
    DailyTimelineActivityOperations operations)
    : ICommandHandler<DeleteDailyTimelineActivityCommand>
{
    public async Task HandleAsync(
        DeleteDailyTimelineActivityCommand command,
        CancellationToken cancellationToken)
    {
        var (day, isNew, now) = await operations.LoadAsync(
            command.UserId,
            command.Date,
            cancellationToken);

        if (!day.RemoveActivity(command.ActivityId, now))
        {
            var pendingInstance = await operations.FindPendingInstanceAsync(
                command.UserId,
                command.Date,
                day,
                command.ActivityId,
                cancellationToken);

            if (pendingInstance?.RecurringPlanId is not { } recurringPlanId)
            {
                throw new UseCaseException(DailyTimelineErrors.ActivityNotFound);
            }

            day.MarkRecurringHandled([recurringPlanId]);
        }

        await operations.SaveAsync(
            day,
            isNew,
            cancellationToken);
    }
}

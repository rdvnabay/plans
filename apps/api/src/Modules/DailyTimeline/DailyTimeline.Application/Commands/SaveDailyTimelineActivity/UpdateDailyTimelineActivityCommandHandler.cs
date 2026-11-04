using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Application.Errors;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;

internal sealed class UpdateDailyTimelineActivityCommandHandler(
    DailyTimelineActivityOperations operations)
    : ICommandHandler<UpdateDailyTimelineActivityCommand>
{
    public async Task HandleAsync(
        UpdateDailyTimelineActivityCommand command,
        CancellationToken cancellationToken)
    {
        var (day, isNew, now) = await operations.LoadAsync(
            command.UserId,
            command.Date,
            cancellationToken);

        var content = PlanContentMapper.ToContent(command.Activity);
        var status = SaveDailyTimelineDayCommandHandler.ParseStatus(command.Activity.Status);
        var storedActivity = day.Activities.FirstOrDefault(activity => activity.Id == command.ActivityId);

        if (storedActivity is not null)
        {
            storedActivity.Update(content, status, command.Activity.PagesRead);
        }
        else
        {
            var pendingInstance = await operations.FindPendingInstanceAsync(
                command.UserId,
                command.Date,
                day,
                command.ActivityId,
                cancellationToken);

            if (pendingInstance is null)
            {
                throw new UseCaseException(DailyTimelineErrors.ActivityNotFound);
            }

            day.AddActivity(
                DailyTimelineActivity.Create(
                    command.ActivityId,
                    content,
                    status,
                    command.Activity.PagesRead,
                    pendingInstance.RecurringPlanId),
                now);
        }

        await operations.SaveAsync(
            day,
            isNew,
            cancellationToken);
    }
}

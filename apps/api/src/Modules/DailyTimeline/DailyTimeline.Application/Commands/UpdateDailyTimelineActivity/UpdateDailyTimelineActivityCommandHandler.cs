using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Application.Internal;
using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.UpdateDailyTimelineActivity;

internal sealed class UpdateDailyTimelineActivityCommandHandler(
    DailyTimelineDayOperations operations) : ICommandHandler<UpdateDailyTimelineActivityCommand, DailyTimelineDayDto>
{
    public async Task<DailyTimelineDayDto> HandleAsync(
        UpdateDailyTimelineActivityCommand command,
        CancellationToken cancellationToken = default)
    {
        var (day, isNew, now) = await operations.LoadAsync(command.UserId, command.Date, cancellationToken);
        var content = PlanContentMapper.ToContent(command);
        var status = SaveDailyTimelineDayCommandHandler.ParseStatus(command.Status);
        var typedActivityId = new DailyTimelineActivityId(command.ActivityId);
        var stored = day.Activities.FirstOrDefault(activity => activity.Id == typedActivityId);

        if (stored is not null)
        {
            stored.Update(content, status, command.PagesRead);
        }
        else
        {
            var instance = await operations.FindPendingInstanceAsync(command.UserId, command.Date, day, command.ActivityId, cancellationToken)
                ?? throw new UseCaseException(DailyTimelineErrors.ActivityNotFound);

            day.AddActivity(
                DailyTimelineActivity.Create(typedActivityId, content, status, command.PagesRead, instance.RecurringPlanId),
                now);
        }

        return await operations.SaveAsync(command.UserId, command.Date, day, isNew, cancellationToken);
    }
}

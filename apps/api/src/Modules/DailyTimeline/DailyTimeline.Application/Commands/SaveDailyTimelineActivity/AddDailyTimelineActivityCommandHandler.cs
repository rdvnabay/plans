using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;

internal sealed class AddDailyTimelineActivityCommandHandler(
    DailyTimelineActivityOperations operations)
    : ICommandHandler<AddDailyTimelineActivityCommand, Guid>
{
    public async Task<Guid> HandleAsync(
        AddDailyTimelineActivityCommand command,
        CancellationToken cancellationToken)
    {
        var (day, isNew, now) = await operations.LoadAsync(
            command.UserId,
            command.Date,
            cancellationToken);

        var activity = DailyTimelineActivity.Create(
            Guid.NewGuid(),
            PlanContentMapper.ToContent(command.Activity),
            SaveDailyTimelineDayCommandHandler.ParseStatus(command.Activity.Status),
            command.Activity.PagesRead);

        day.AddActivity(activity, now);

        await operations.SaveAsync(
            day,
            isNew,
            cancellationToken);

        return activity.Id;
    }
}

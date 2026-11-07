using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Application.Internal;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.AddDailyTimelineActivity;

internal sealed class AddDailyTimelineActivityCommandHandler(
    DailyTimelineDayOperations operations) : ICommandHandler<AddDailyTimelineActivityCommand, AddDailyTimelineActivityResult>
{
    public async Task<AddDailyTimelineActivityResult> HandleAsync(
        AddDailyTimelineActivityCommand command,
        CancellationToken cancellationToken = default)
    {
        var (day, isNew, now) = await operations.LoadAsync(command.UserId, command.Date, cancellationToken);
        var activity = DailyTimelineActivity.Create(
            DailyTimelineActivityId.New(),
            PlanContentMapper.ToContent(command),
            SaveDailyTimelineDayCommandHandler.ParseStatus(command.Status),
            command.PagesRead);

        day.AddActivity(activity, now);

        var savedDay = await operations.SaveAsync(command.UserId, command.Date, day, isNew, cancellationToken);
        return new AddDailyTimelineActivityResult(activity.Id.Value, savedDay);
    }
}

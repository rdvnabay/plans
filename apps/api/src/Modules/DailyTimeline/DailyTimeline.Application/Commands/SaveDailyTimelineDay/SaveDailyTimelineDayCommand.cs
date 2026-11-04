using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;

public sealed record SaveDailyTimelineDayCommand(
    Guid UserId,
    DateOnly Date,
    SaveDailyTimelineDayRequest Request) : ICommand<DailyTimelineDayDto>;

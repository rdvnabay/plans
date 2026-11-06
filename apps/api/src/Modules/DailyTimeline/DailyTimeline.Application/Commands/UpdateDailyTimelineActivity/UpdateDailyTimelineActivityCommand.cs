using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.UpdateDailyTimelineActivity;

public sealed record UpdateDailyTimelineActivityCommand(
    string UserId,
    DateOnly Date,
    Guid ActivityId,
    string Title,
    string Type,
    string? Start = null,
    string? End = null,
    string? Note = null,
    Guid? LinkedBookId = null,
    string? LinkedBookTitle = null,
    string? SourceRecordId = null,
    string? SourceModuleKey = null,
    string? SourceLabel = null,
    string? ExamType = null,
    string? TargetUnit = null,
    int? TargetValue = null,
    string? Status = null,
    int? PagesRead = null,
    string? Category = null) : ICommand<DailyTimelineDayDto>, IPlanContentRequest;

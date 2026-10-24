using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.RecurringPlans.Abstractions;
using PersonalHub.Application.Modules.RecurringPlans.Contracts;
using PersonalHub.Application.Modules.RecurringPlans.Internal;
using PersonalHub.Application.Modules.RecurringPlans.Mapping;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Domain.RecurringPlans;
using PersonalHub.Domain.SharedKernel;
using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Application.Modules.RecurringPlans.Commands.CreateRecurringPlan;

/// <summary>Creates a rule, optionally turning an existing single plan on the start day into it.</summary>
public sealed class CreateRecurringPlanCommandHandler
{
    private readonly IRecurringPlanRepository _recurringPlans;
    private readonly IDailyTimelineRecurringPlanApi _dailyTimeline;
    private readonly IUnitOfWork _unitOfWork;
    private readonly RecurringPlanClientIds _clientIds;
    private readonly RecurringPlanCalendar _calendar;
    private readonly RecurringPlanChangeResultBuilder _results;

    internal CreateRecurringPlanCommandHandler(
        IRecurringPlanRepository recurringPlans,
        IDailyTimelineRecurringPlanApi dailyTimeline,
        IUnitOfWork unitOfWork,
        RecurringPlanClientIds clientIds,
        RecurringPlanCalendar calendar,
        RecurringPlanChangeResultBuilder results)
    {
        _recurringPlans = recurringPlans;
        _dailyTimeline = dailyTimeline;
        _unitOfWork = unitOfWork;
        _clientIds = clientIds;
        _calendar = calendar;
        _results = results;
    }
    public async Task<RecurringPlanChangeDto> HandleAsync(CreateRecurringPlanCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, request) = (command.UserId, command.Request);
        // A retry of an applied request (e.g. the response was lost) returns the existing rule instead of a second one.
        if (await _clientIds.FindAppliedAsync(userId, request.Id, cancellationToken) is { } existing)
            return await _results.BuildAsync(userId, existing, existing.StartDate, cancellationToken);

        var now = _calendar.UtcNow();
        var startDate = request.StartDate ?? await _calendar.TodayAsync(userId, cancellationToken);
        var content = RecurringPlanMapper.ToContent(request);
        var rule = RecurringPlan.Create(userId, content, request.Weekdays, startDate, request.EndDate, now, request.Id);
        _recurringPlans.Add(rule);

        if (request.ReplaceActivityId is { } activityId)
        {
            await _dailyTimeline.ReplaceSingleActivityAsync(
                rule.UserId,
                rule.StartDate,
                activityId,
                RecurringPlanOccurrenceMapper.ToDailyTimelineContent(rule, rule.StartDate),
                rule.AppliesOn(rule.StartDate),
                now,
                cancellationToken);
            await _unitOfWork.SaveChangesAsync(cancellationToken);
        }
        else
            await _unitOfWork.SaveChangesAsync(cancellationToken);

        return await _results.BuildAsync(userId, rule, startDate, cancellationToken);
    }

}

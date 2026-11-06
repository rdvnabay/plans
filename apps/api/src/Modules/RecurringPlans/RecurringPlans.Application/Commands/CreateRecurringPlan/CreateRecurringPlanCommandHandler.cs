using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Inputs;
using PersonalHub.Modules.RecurringPlans.Application.Internal;
using PersonalHub.Modules.RecurringPlans.Application.Mapping;
using PersonalHub.Modules.RecurringPlans.Domain;

namespace PersonalHub.Modules.RecurringPlans.Application.Commands.CreateRecurringPlan;

/// <summary>Creates a rule, optionally turning an existing single plan on the start day into it.</summary>
public sealed class CreateRecurringPlanCommandHandler : ICommandHandler<CreateRecurringPlanCommand, RecurringPlanChangeDto>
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

    public async Task<RecurringPlanChangeDto> HandleAsync(
        CreateRecurringPlanCommand command,
        CancellationToken cancellationToken = default)
    {
        var (userId, request) = (command.UserId, command.Request);

        // A retry of an applied request (e.g. the response was lost) returns the existing rule instead of a second one.
        if (await _clientIds.FindAppliedAsync(userId, request.Id, cancellationToken) is { } existing)
        {
            return await _results.BuildAsync(userId, existing, existing.StartDate, cancellationToken);
        }

        var now = _calendar.UtcNow();
        var startDate = request.StartDate ?? await _calendar.TodayAsync(userId, cancellationToken);
        var content = RecurringPlanMapper.ToContent(request);
        var planId = request.Id is { } requestedId && requestedId != Guid.Empty
            ? requestedId
            : Guid.CreateVersion7();

        var rule = RecurringPlan.Create(
            planId,
            userId,
            content,
            request.Weekdays,
            startDate,
            request.EndDate,
            now);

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
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return await _results.BuildAsync(userId, rule, startDate, cancellationToken);
    }
}

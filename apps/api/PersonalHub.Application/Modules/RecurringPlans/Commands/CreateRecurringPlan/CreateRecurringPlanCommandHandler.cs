using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.DailyTimeline.Abstractions;
using PersonalHub.Application.Modules.DailyTimeline.Contracts;
using PersonalHub.Application.Modules.RecurringPlans.Abstractions;
using PersonalHub.Application.Modules.RecurringPlans.Contracts;
using PersonalHub.Application.Modules.RecurringPlans.Internal;
using PersonalHub.Application.Modules.RecurringPlans.Mapping;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Domain.RecurringPlans;
using PersonalHub.Domain.SharedKernel;

namespace PersonalHub.Application.Modules.RecurringPlans.Commands.CreateRecurringPlan;

/// <summary>Creates a rule, optionally turning an existing single plan on the start day into it.</summary>
public sealed class CreateRecurringPlanCommandHandler
{
    private readonly IRecurringPlanRepository _recurringPlans;
    private readonly IDailyTimelineRepository _days;
    private readonly IUnitOfWork _unitOfWork;
    private readonly RecurringPlanClientIds _clientIds;
    private readonly RecurringPlanCalendar _calendar;
    private readonly RecurringPlanChangeResultBuilder _results;

    internal CreateRecurringPlanCommandHandler(
        IRecurringPlanRepository recurringPlans,
        IDailyTimelineRepository days,
        IUnitOfWork unitOfWork,
        RecurringPlanClientIds clientIds,
        RecurringPlanCalendar calendar,
        RecurringPlanChangeResultBuilder results)
    {
        _recurringPlans = recurringPlans;
        _days = days;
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
        var content = PlanContentMapper.ToContent(request);
        var rule = RecurringPlan.Create(userId, content, request.Weekdays, startDate, request.EndDate, now, request.Id);
        _recurringPlans.Add(rule);

        if (request.ReplaceActivityId is { } activityId)
            await ReplaceSinglePlanAsync(rule, activityId, content, now, cancellationToken);
        else
            await _unitOfWork.SaveChangesAsync(cancellationToken);

        return await _results.BuildAsync(userId, rule, startDate, cancellationToken);
    }

    private async Task ReplaceSinglePlanAsync(RecurringPlan rule, Guid activityId, PlanContent content, DateTime now, CancellationToken cancellationToken)
    {
        var day = await _days.GetAsync(rule.UserId, rule.StartDate, cancellationToken);
        var single = day?.Activities.FirstOrDefault(activity => activity.Id == activityId)
            ?? throw new KeyNotFoundException("Dönüştürülecek plan bulunamadı.");
        if (!rule.AppliesOn(rule.StartDate))
        {
            // The start day is not one of the weekdays: that day's plan stays single, with the new content.
            single.Update(content, single.Status, single.PagesRead);
        }
        else if (single.Status == DailyTimelineActivityStatus.Completed)
        {
            single.LinkToRecurringPlan(rule.Id, content);
            day!.MarkRecurringHandled([rule.Id]);
        }
        else
        {
            // An unfinished single plan is replaced by the rule's instance for that day.
            day!.RemoveActivity(single.Id, now);
        }

        day!.IncrementVersion();
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}

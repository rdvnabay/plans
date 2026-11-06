using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Inputs;
using PersonalHub.Modules.RecurringPlans.Application.Internal;
using PersonalHub.Modules.RecurringPlans.Application.Mapping;
using PersonalHub.Modules.RecurringPlans.Domain;

namespace PersonalHub.Modules.RecurringPlans.Application.Commands.UpdateRecurringPlanFrom;

/// <summary>
/// Changes a rule from a day on; earlier days keep the old rule. A rule that started earlier ends the day before
/// and a new rule starts on the change day. No weekdays means the repeat ends there.
/// </summary>
public sealed class UpdateRecurringPlanFromCommandHandler : ICommandHandler<UpdateRecurringPlanFromCommand, RecurringPlanChangeDto>
{
    private readonly IRecurringPlanRepository _recurringPlans;
    private readonly IDailyTimelineRecurringPlanApi _dailyTimeline;
    private readonly IUnitOfWork _unitOfWork;
    private readonly RecurringPlanClientIds _clientIds;
    private readonly RecurringPlanCalendar _calendar;
    private readonly RecurringPlanChangeResultBuilder _results;

    internal UpdateRecurringPlanFromCommandHandler(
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
        UpdateRecurringPlanFromCommand command,
        CancellationToken cancellationToken = default)
    {
        var (userId, request) = (command.UserId, command.Request);

        // A split that was already applied (retry) returns the same result.
        if (await _clientIds.FindAppliedAsync(userId, request.NewPlanId, cancellationToken) is { } applied)
        {
            return await _results.BuildAsync(userId, applied, applied.StartDate, cancellationToken);
        }

        var rule = await _recurringPlans.GetAsync(userId, command.PlanId, cancellationToken)
            ?? throw new UseCaseException(RecurringPlansErrors.RecurringPlanNotFound);
        var date = await _calendar.ResolveChangeDateAsync(rule, command.From, cancellationToken);

        if (request.Weekdays.Count > 0 && request.EndDate < date)
        {
            throw new ArgumentException("Bitiş tarihi değişiklik gününden önce olamaz.", nameof(command));
        }

        var change = new Change(userId, date, request, RecurringPlanMapper.ToContent(request), _calendar.UtcNow());
        var previousPlanAppliesOnDate = rule.AppliesOn(date);
        var next = await ChangeRuleAsync(rule, change, cancellationToken);
        var nextOccurrence = next?.AppliesOn(date) == true
            ? RecurringPlanOccurrenceMapper.ToDailyTimelineContent(next, date)
            : null;

        await _dailyTimeline.ApplyPlanChangeAsync(
            userId,
            date,
            rule.Id,
            previousPlanAppliesOnDate,
            request.Weekdays.Count == 0,
            nextOccurrence,
            RecurringPlanOccurrenceMapper.ToPlanContent(change.Content),
            request.SingleActivityId,
            change.Now,
            cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return await _results.BuildAsync(userId, next, date, cancellationToken);
    }

    /// <summary>The rule in effect from the change day, or null when the repeat ends there.</summary>
    private async Task<RecurringPlan?> ChangeRuleAsync(
        RecurringPlan rule,
        Change change,
        CancellationToken cancellationToken)
    {
        var (date, request, now) = (change.Date, change.Request, change.Now);

        if (request.Weekdays.Count == 0)
        {
            if (date <= rule.StartDate)
            {
                _recurringPlans.Remove(rule);
            }
            else
            {
                rule.SetEndDate(date.AddDays(-1), now);
            }

            return null;
        }

        if (date <= rule.StartDate)
        {
            rule.Update(change.Content, request.Weekdays, now);
            rule.SetEndDate(request.EndDate, now);
            return rule;
        }

        rule.SetEndDate(date.AddDays(-1), now);

        var requestedPlanId = request.NewPlanId is { } id && id != Guid.Empty
            ? id
            : Guid.CreateVersion7();

        var next = RecurringPlan.Create(
            requestedPlanId,
            change.UserId,
            change.Content,
            request.Weekdays,
            date,
            request.EndDate,
            now);

        _recurringPlans.Add(next);
        return next;
    }

    private sealed record Change(
        string UserId,
        DateOnly Date,
        UpdateRecurringPlanInput Request,
        RecurringPlanContent Content,
        DateTime Now);
}

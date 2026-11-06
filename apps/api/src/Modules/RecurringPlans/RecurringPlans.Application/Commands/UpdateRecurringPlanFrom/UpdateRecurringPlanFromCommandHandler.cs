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
internal sealed class UpdateRecurringPlanFromCommandHandler(
    IRecurringPlanRepository recurringPlans,
    IDailyTimelineRecurringPlanApi dailyTimeline,
    IRecurringPlansUnitOfWork unitOfWork,
    RecurringPlanClientIds clientIds,
    RecurringPlanCalendar calendar,
    RecurringPlanChangeResultBuilder results) : ICommandHandler<UpdateRecurringPlanFromCommand, RecurringPlanChangeDto>
{
    public async Task<RecurringPlanChangeDto> HandleAsync(
        UpdateRecurringPlanFromCommand command,
        CancellationToken cancellationToken = default)
    {
        var (userId, request) = (command.UserId, command.Request);

        // A split that was already applied (retry) returns the same result.
        if (await clientIds.FindAppliedAsync(userId, request.NewPlanId, cancellationToken) is { } applied)
        {
            return await results.BuildAsync(userId, applied, applied.StartDate, cancellationToken);
        }

        var rule = await recurringPlans.GetAsync(userId, new RecurringPlanId(command.PlanId), cancellationToken)
            ?? throw new UseCaseException(RecurringPlansErrors.RecurringPlanNotFound);
        var date = await calendar.ResolveChangeDateAsync(rule, command.From, cancellationToken);

        if (request.Weekdays.Count > 0 && request.EndDate < date)
        {
            throw new ArgumentException("Bitiş tarihi değişiklik gününden önce olamaz.", nameof(command));
        }

        var change = new Change(userId, date, request, RecurringPlanMapper.ToContent(request), calendar.UtcNow());
        var previousPlanAppliesOnDate = rule.AppliesOn(date);
        var next = await ChangeRuleAsync(rule, change, cancellationToken);
        var nextOccurrence = next?.AppliesOn(date) == true
            ? RecurringPlanOccurrenceMapper.ToDailyTimelineContent(next, date)
            : null;

        await dailyTimeline.ApplyPlanChangeAsync(
            userId,
            date,
            rule.Id.Value,
            previousPlanAppliesOnDate,
            request.Weekdays.Count == 0,
            nextOccurrence,
            RecurringPlanOccurrenceMapper.ToPlanContent(change.Content),
            request.SingleActivityId,
            change.Now,
            cancellationToken);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return await results.BuildAsync(userId, next, date, cancellationToken);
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
                recurringPlans.Remove(rule);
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
            ? new RecurringPlanId(id)
            : RecurringPlanId.New();

        var next = RecurringPlan.Create(
            requestedPlanId,
            change.UserId,
            change.Content,
            request.Weekdays,
            date,
            request.EndDate,
            now);

        recurringPlans.Add(next);
        return next;
    }

    private sealed record Change(
        string UserId,
        DateOnly Date,
        UpdateRecurringPlanInput Request,
        RecurringPlanContent Content,
        DateTime Now);
}

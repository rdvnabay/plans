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

namespace PersonalHub.Application.Modules.RecurringPlans.Commands.UpdateRecurringPlanFrom;

/// <summary>
/// Changes a rule from a day on; earlier days keep the old rule. A rule that started earlier ends the day before
/// and a new rule starts on the change day. No weekdays means the repeat ends there.
/// </summary>
public sealed class UpdateRecurringPlanFromCommandHandler
{
    private readonly IRecurringPlanRepository _recurringPlans;
    private readonly IDailyTimelineRepository _days;
    private readonly IUnitOfWork _unitOfWork;
    private readonly RecurringPlanClientIds _clientIds;
    private readonly RecurringPlanCalendar _calendar;
    private readonly RecurringPlanChangeResultBuilder _results;

    internal UpdateRecurringPlanFromCommandHandler(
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
    public async Task<RecurringPlanChangeDto> HandleAsync(UpdateRecurringPlanFromCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, request) = (command.UserId, command.Request);
        // A split that was already applied (retry) returns the same result.
        if (await _clientIds.FindAppliedAsync(userId, request.NewPlanId, cancellationToken) is { } applied)
            return await _results.BuildAsync(userId, applied, applied.StartDate, cancellationToken);

        var rule = await _recurringPlans.GetAsync(userId, command.PlanId, cancellationToken)
            ?? throw new KeyNotFoundException("Tekrarlayan plan bulunamadı.");
        var date = await _calendar.ResolveChangeDateAsync(rule, command.From, cancellationToken);
        if (request.Weekdays.Count > 0 && request.EndDate < date)
            throw new ArgumentException("Bitiş tarihi değişiklik gününden önce olamaz.", nameof(command));

        var change = new Change(userId, date, request, PlanContentMapper.ToContent(request), _calendar.UtcNow());
        var dayState = await LoadDayStateAsync(rule, change, cancellationToken);
        var next = await ChangeRuleAsync(rule, change, cancellationToken);
        var dayToSave = AdjustChangeDay(change, dayState, next);

        if (dayToSave.Day is not null && dayToSave.IsNew) _days.Add(dayToSave.Day);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return await _results.BuildAsync(userId, next, date, cancellationToken);
    }

    /// <summary>The change day as it was before the rule changed (read first: the old rule decides what is pending).</summary>
    private async Task<DayState> LoadDayStateAsync(RecurringPlan rule, Change change, CancellationToken cancellationToken)
    {
        var day = await _days.GetAsync(change.UserId, change.Date, cancellationToken);
        var materialized = day?.Activities.FirstOrDefault(activity => activity.RecurringPlanId == rule.Id);
        var wasPending = materialized is null && rule.AppliesOn(change.Date) && day?.IsRecurringHandled(rule.Id) != true;
        return new DayState(day, materialized, wasPending);
    }

    /// <summary>The rule in effect from the change day, or null when the repeat ends there.</summary>
    private async Task<RecurringPlan?> ChangeRuleAsync(RecurringPlan rule, Change change, CancellationToken cancellationToken)
    {
        var (date, request, now) = (change.Date, change.Request, change.Now);
        if (request.Weekdays.Count == 0)
        {
            if (date <= rule.StartDate) _recurringPlans.Remove(rule);
            else rule.SetEndDate(date.AddDays(-1), now);
            return null;
        }

        if (date <= rule.StartDate)
        {
            rule.Update(change.Content, request.Weekdays, now);
            rule.SetEndDate(request.EndDate, now);
            return rule;
        }

        rule.SetEndDate(date.AddDays(-1), now);
        var next = RecurringPlan.Create(change.UserId, change.Content, request.Weekdays, date, request.EndDate, now, request.NewPlanId);
        _recurringPlans.Add(next);
        return next;
    }

    /// <summary>
    /// Brings the change day in line with <paramref name="next"/>. Virtual instances follow the rules by themselves;
    /// only a stored instance, or the single plan left behind when the repeat ends, is written.
    /// </summary>
    private static DayToSave AdjustChangeDay(Change change, DayState state, RecurringPlan? next)
    {
        if (next is null)
            return KeepAsSinglePlan(change, state);
        if (state.Materialized is not { } materialized)
            return DayToSave.None;

        if (next.AppliesOn(change.Date))
        {
            materialized.LinkToRecurringPlan(next.Id, change.Content);
            state.Day!.MarkRecurringHandled([next.Id]);
        }
        else
        {
            state.Day!.ReleaseRecurringInstance(materialized, change.Now);
        }
        return new DayToSave(state.Day, IsNew: false);
    }

    /// <summary>The repeat ends: that day's instance, stored or still virtual, is kept as a single plan.</summary>
    private static DayToSave KeepAsSinglePlan(Change change, DayState state)
    {
        if (state.Materialized is not null)
        {
            state.Materialized.LinkToRecurringPlan(null, change.Content);
            return new DayToSave(state.Day, IsNew: false);
        }

        if (!state.WasPending)
            return DayToSave.None;
        var day = state.Day ?? DailyTimelineDay.CreateEmpty(change.UserId, change.Date, change.Now);
        day.AddActivity(DailyTimelineActivity.Create(SingleActivityId(change.Request), change.Content), change.Now);
        return new DayToSave(day, IsNew: state.Day is null);
    }

    /// <summary>The client may choose the id of the single plan left behind, so offline copies match the server.</summary>
    private static Guid SingleActivityId(UpdateRecurringPlanRequest request) =>
        request.SingleActivityId is { } id && id != Guid.Empty ? id : Guid.NewGuid();

    private sealed record Change(string UserId, DateOnly Date, UpdateRecurringPlanRequest Request, PlanContent Content, DateTime Now);

    private sealed record DayState(DailyTimelineDay? Day, DailyTimelineActivity? Materialized, bool WasPending);

    /// <summary>The day to save (null when it did not change) and whether it is new.</summary>
    private sealed record DayToSave(DailyTimelineDay? Day, bool IsNew)
    {
        public static readonly DayToSave None = new(null, IsNew: false);
    }
}

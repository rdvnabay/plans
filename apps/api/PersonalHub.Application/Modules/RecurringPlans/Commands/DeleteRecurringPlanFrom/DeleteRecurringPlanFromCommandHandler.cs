using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.RecurringPlans.Abstractions;
using PersonalHub.Application.Modules.RecurringPlans.Contracts;
using PersonalHub.Application.Modules.RecurringPlans.Internal;
using PersonalHub.Application.Modules.RecurringPlans.Mapping;
using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Application.Modules.RecurringPlans.Commands.DeleteRecurringPlanFrom;

/// <summary>Ends a rule from a day on; earlier days and a completed instance on that day are kept.</summary>
public sealed class DeleteRecurringPlanFromCommandHandler
{
    private readonly IRecurringPlanRepository _recurringPlans;
    private readonly IDailyTimelineRecurringPlanApi _dailyTimeline;
    private readonly IUnitOfWork _unitOfWork;
    private readonly RecurringPlanCalendar _calendar;
    private readonly RecurringPlanChangeResultBuilder _results;

    internal DeleteRecurringPlanFromCommandHandler(
        IRecurringPlanRepository recurringPlans,
        IDailyTimelineRecurringPlanApi dailyTimeline,
        IUnitOfWork unitOfWork,
        RecurringPlanCalendar calendar,
        RecurringPlanChangeResultBuilder results)
    {
        _recurringPlans = recurringPlans;
        _dailyTimeline = dailyTimeline;
        _unitOfWork = unitOfWork;
        _calendar = calendar;
        _results = results;
    }
    public async Task<RecurringPlanChangeDto> HandleAsync(DeleteRecurringPlanFromCommand command, CancellationToken cancellationToken = default)
    {
        var rule = await _recurringPlans.GetAsync(command.UserId, command.PlanId, cancellationToken)
            ?? throw new KeyNotFoundException("Tekrarlayan plan bulunamadı.");
        var date = await _calendar.ResolveChangeDateAsync(rule, command.From, cancellationToken);
        var now = _calendar.UtcNow();
        if (date <= rule.StartDate) _recurringPlans.Remove(rule);
        else rule.SetEndDate(date.AddDays(-1), now);

        await _dailyTimeline.ReleaseInstanceAsync(command.UserId, date, rule.Id, now, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return await _results.BuildAsync(command.UserId, plan: null, date, cancellationToken);
    }
}

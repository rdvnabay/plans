using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.DailyTimeline.Abstractions;
using PersonalHub.Application.Modules.DailyTimeline.Contracts;
using PersonalHub.Application.Modules.RecurringPlans.Abstractions;
using PersonalHub.Application.Modules.RecurringPlans.Contracts;
using PersonalHub.Application.Modules.RecurringPlans.Internal;
using PersonalHub.Application.Modules.RecurringPlans.Mapping;

namespace PersonalHub.Application.Modules.RecurringPlans.Commands.DeleteRecurringPlanFrom;

/// <summary>Ends a rule from a day on; earlier days and a completed instance on that day are kept.</summary>
public sealed class DeleteRecurringPlanFromCommandHandler
{
    private readonly IRecurringPlanRepository _recurringPlans;
    private readonly IDailyTimelineRepository _days;
    private readonly IUnitOfWork _unitOfWork;
    private readonly RecurringPlanCalendar _calendar;
    private readonly RecurringPlanChangeResultBuilder _results;

    internal DeleteRecurringPlanFromCommandHandler(
        IRecurringPlanRepository recurringPlans,
        IDailyTimelineRepository days,
        IUnitOfWork unitOfWork,
        RecurringPlanCalendar calendar,
        RecurringPlanChangeResultBuilder results)
    {
        _recurringPlans = recurringPlans;
        _days = days;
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

        var day = await _days.GetAsync(command.UserId, date, cancellationToken);
        var materialized = day?.Activities.FirstOrDefault(activity => activity.RecurringPlanId == rule.Id);
        if (materialized is not null)
        {
            day!.ReleaseRecurringInstance(materialized, now);
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return await _results.BuildAsync(command.UserId, plan: null, date, cancellationToken);
    }
}

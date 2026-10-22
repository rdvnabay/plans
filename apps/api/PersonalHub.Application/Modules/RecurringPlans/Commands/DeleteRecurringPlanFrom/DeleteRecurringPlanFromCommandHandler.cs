using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.DailyTimeline;

namespace PersonalHub.Application.Modules.RecurringPlans.Commands.DeleteRecurringPlanFrom;

/// <summary>Ends a rule from a day on; earlier days and a completed instance on that day are kept.</summary>
public sealed class DeleteRecurringPlanFromCommandHandler(
    IRecurringPlanRepository recurringPlans,
    IDailyTimelineRepository days,
    IUnitOfWork unitOfWork,
    RecurringPlanCalendar calendar,
    RecurringPlanChangeResultBuilder results)
{
    public async Task<RecurringPlanChangeDto> HandleAsync(DeleteRecurringPlanFromCommand command, CancellationToken cancellationToken = default)
    {
        var rule = await recurringPlans.GetAsync(command.UserId, command.PlanId, cancellationToken)
            ?? throw new KeyNotFoundException("Tekrarlayan plan bulunamadı.");
        var date = await calendar.ResolveChangeDateAsync(rule, command.From, cancellationToken);
        var now = calendar.UtcNow();
        if (date <= rule.StartDate) recurringPlans.Remove(rule);
        else rule.SetEndDate(date.AddDays(-1), now);

        var day = await days.GetAsync(command.UserId, date, cancellationToken);
        var materialized = day?.Activities.FirstOrDefault(activity => activity.RecurringPlanId == rule.Id);
        // The day repository also saves rule changes tracked in the same unit of work.
        if (materialized is not null)
        {
            day!.ReleaseRecurringInstance(materialized, now);
            await days.SaveAsync(day, isNew: false, cancellationToken);
        }
        else
        {
            await unitOfWork.SaveChangesAsync(cancellationToken);
        }

        return await results.BuildAsync(command.UserId, plan: null, date, cancellationToken);
    }
}

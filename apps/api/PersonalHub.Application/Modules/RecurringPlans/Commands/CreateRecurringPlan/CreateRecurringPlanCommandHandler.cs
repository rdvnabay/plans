using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.DailyTimeline;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.RecurringPlans.Commands.CreateRecurringPlan;

/// <summary>Creates a rule, optionally turning an existing single plan on the start day into it.</summary>
public sealed class CreateRecurringPlanCommandHandler(
    IRecurringPlanRepository recurringPlans,
    IDailyTimelineRepository days,
    IUnitOfWork unitOfWork,
    RecurringPlanClientIds clientIds,
    RecurringPlanCalendar calendar,
    RecurringPlanChangeResultBuilder results)
{
    public async Task<RecurringPlanChangeDto> HandleAsync(CreateRecurringPlanCommand command, CancellationToken cancellationToken = default)
    {
        var (userId, request) = (command.UserId, command.Request);
        // A retry of an applied request (e.g. the response was lost) returns the existing rule instead of a second one.
        if (await clientIds.FindAppliedAsync(userId, request.Id, cancellationToken) is { } existing)
            return await results.BuildAsync(userId, existing, existing.StartDate, cancellationToken);

        var now = calendar.UtcNow();
        var startDate = request.StartDate ?? await calendar.TodayAsync(userId, cancellationToken);
        var content = PlanContentMapper.ToContent(request);
        var rule = RecurringPlan.Create(userId, content, request.Weekdays, startDate, request.EndDate, now, request.Id);
        recurringPlans.Add(rule);

        if (request.ReplaceActivityId is { } activityId)
            await ReplaceSinglePlanAsync(rule, activityId, content, now, cancellationToken);
        else
            await unitOfWork.SaveChangesAsync(cancellationToken);

        return await results.BuildAsync(userId, rule, startDate, cancellationToken);
    }

    private async Task ReplaceSinglePlanAsync(RecurringPlan rule, Guid activityId, PlanContent content, DateTime now, CancellationToken cancellationToken)
    {
        var day = await days.GetAsync(rule.UserId, rule.StartDate, cancellationToken);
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

        // The day repository also saves the new rule tracked in the same unit of work.
        await days.SaveAsync(day!, isNew: false, cancellationToken);
    }
}

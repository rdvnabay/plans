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
internal sealed class CreateRecurringPlanCommandHandler(
    IRecurringPlanRepository recurringPlans,
    IDailyTimelineRecurringPlanApi dailyTimeline,
    IRecurringPlansUnitOfWork unitOfWork,
    RecurringPlanClientIds clientIds,
    RecurringPlanCalendar calendar,
    RecurringPlanChangeResultBuilder results) : ICommandHandler<CreateRecurringPlanCommand, RecurringPlanChangeDto>
{
    public async Task<RecurringPlanChangeDto> HandleAsync(
        CreateRecurringPlanCommand command,
        CancellationToken cancellationToken = default)
    {
        var (userId, request) = (command.UserId, command.Request);

        // A retry of an applied request (e.g. the response was lost) returns the existing rule instead of a second one.
        if (await clientIds.FindAppliedAsync(userId, request.Id, cancellationToken) is { } existing)
        {
            return await results.BuildAsync(userId, existing, existing.StartDate, cancellationToken);
        }

        var now = calendar.UtcNow();
        var startDate = request.StartDate ?? await calendar.TodayAsync(userId, cancellationToken);
        var content = RecurringPlanMapper.ToContent(request);
        var planId = request.Id is { } requestedId && requestedId != Guid.Empty
            ? new RecurringPlanId(requestedId)
            : RecurringPlanId.New();

        var rule = RecurringPlan.Create(
            planId,
            userId,
            content,
            request.Weekdays,
            startDate,
            request.EndDate,
            now);

        recurringPlans.Add(rule);

        if (request.ReplaceActivityId is { } activityId)
        {
            await dailyTimeline.ReplaceSingleActivityAsync(
                rule.UserId,
                rule.StartDate,
                activityId,
                RecurringPlanOccurrenceMapper.ToDailyTimelineContent(rule, rule.StartDate),
                rule.AppliesOn(rule.StartDate),
                now,
                cancellationToken);
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);

        return await results.BuildAsync(userId, rule, startDate, cancellationToken);
    }
}

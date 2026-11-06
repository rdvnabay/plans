using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Internal;
using PersonalHub.Modules.RecurringPlans.Application.Mapping;
using PersonalHub.Modules.RecurringPlans.Domain;

namespace PersonalHub.Modules.RecurringPlans.Application.Commands.DeleteRecurringPlanFrom;

/// <summary>Ends a rule from a day on; earlier days and a completed instance on that day are kept.</summary>
internal sealed class DeleteRecurringPlanFromCommandHandler(
    IRecurringPlanRepository recurringPlans,
    IDailyTimelineRecurringPlanApi dailyTimeline,
    IRecurringPlansUnitOfWork unitOfWork,
    RecurringPlanCalendar calendar,
    RecurringPlanChangeResultBuilder results) : ICommandHandler<DeleteRecurringPlanFromCommand, RecurringPlanChangeDto>
{
    public async Task<RecurringPlanChangeDto> HandleAsync(
        DeleteRecurringPlanFromCommand command,
        CancellationToken cancellationToken = default)
    {
        var rule = await recurringPlans.GetAsync(
            command.UserId,
            new RecurringPlanId(command.PlanId),
            cancellationToken)
            ?? throw new UseCaseException(RecurringPlansErrors.RecurringPlanNotFound);
        var date = await calendar.ResolveChangeDateAsync(rule, command.From, cancellationToken);
        var now = calendar.UtcNow();

        if (date <= rule.StartDate)
        {
            recurringPlans.Remove(rule);
        }
        else
        {
            rule.SetEndDate(date.AddDays(-1), now);
        }

        await dailyTimeline.ReleaseInstanceAsync(
            command.UserId,
            date,
            rule.Id.Value,
            now,
            cancellationToken);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return await results.BuildAsync(command.UserId, plan: null, date, cancellationToken);
    }
}

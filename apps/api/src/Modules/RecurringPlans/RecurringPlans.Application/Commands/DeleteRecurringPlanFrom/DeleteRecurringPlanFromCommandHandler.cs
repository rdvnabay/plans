using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Internal;
using PersonalHub.Modules.RecurringPlans.Application.Mapping;

namespace PersonalHub.Modules.RecurringPlans.Application.Commands.DeleteRecurringPlanFrom;

/// <summary>Ends a rule from a day on; earlier days and a completed instance on that day are kept.</summary>
public sealed class DeleteRecurringPlanFromCommandHandler : ICommandHandler<DeleteRecurringPlanFromCommand, RecurringPlanChangeDto>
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

    public async Task<RecurringPlanChangeDto> HandleAsync(
        DeleteRecurringPlanFromCommand command,
        CancellationToken cancellationToken = default)
    {
        var rule = await _recurringPlans.GetAsync(command.UserId, command.PlanId, cancellationToken)
            ?? throw new UseCaseException(RecurringPlansErrors.RecurringPlanNotFound);
        var date = await _calendar.ResolveChangeDateAsync(rule, command.From, cancellationToken);
        var now = _calendar.UtcNow();

        if (date <= rule.StartDate)
        {
            _recurringPlans.Remove(rule);
        }
        else
        {
            rule.SetEndDate(date.AddDays(-1), now);
        }

        await _dailyTimeline.ReleaseInstanceAsync(command.UserId, date, rule.Id, now, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return await _results.BuildAsync(command.UserId, plan: null, date, cancellationToken);
    }
}

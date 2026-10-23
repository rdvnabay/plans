using FluentValidation;
using PersonalHub.Application.Modules.DailyTimeline.Contracts;
using PersonalHub.Application.Modules.RecurringPlans.Contracts;
using PersonalHub.Application.Modules.RecurringPlans.Internal;

namespace PersonalHub.Application.Modules.RecurringPlans.Commands.UpdateRecurringPlanFrom;

public sealed class UpdateRecurringPlanRequestValidator : AbstractValidator<UpdateRecurringPlanRequest>
{
    public UpdateRecurringPlanRequestValidator()
    {
        Include(new PlanContentRules<UpdateRecurringPlanRequest>());
        RuleFor(request => request.Weekdays).Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(RecurringPlanWeekdays.AreValid).WithMessage(RecurringPlanWeekdays.Message);
    }
}

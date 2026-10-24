using FluentValidation;
using PersonalHub.Modules.RecurringPlans.Api.Contracts;
using PersonalHub.Modules.RecurringPlans.Api.Validation;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;

namespace PersonalHub.Modules.RecurringPlans.Api.Validation;

public sealed class UpdateRecurringPlanRequestValidator : AbstractValidator<UpdateRecurringPlanRequest>
{
    public UpdateRecurringPlanRequestValidator()
    {
        Include(new RecurringPlanContentRules<UpdateRecurringPlanRequest>());
        RuleFor(request => request.Weekdays).Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(RecurringPlanWeekdays.AreValid).WithMessage(RecurringPlanWeekdays.Message);
    }
}

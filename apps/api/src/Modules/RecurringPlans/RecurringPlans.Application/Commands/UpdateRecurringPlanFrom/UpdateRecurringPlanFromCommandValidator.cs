using FluentValidation;
using PersonalHub.Modules.RecurringPlans.Application.Inputs;
using PersonalHub.Modules.RecurringPlans.Application.Validation;

namespace PersonalHub.Modules.RecurringPlans.Application.Commands.UpdateRecurringPlanFrom;

public sealed class UpdateRecurringPlanFromCommandValidator : AbstractValidator<UpdateRecurringPlanFromCommand>
{
    public UpdateRecurringPlanFromCommandValidator()
    {
        RuleFor(command => command.Request)
            .SetValidator(new RecurringPlanContentRules<UpdateRecurringPlanInput>());

        RuleFor(command => command.Request.Weekdays)
            .Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(RecurringPlanWeekdays.AreValid)
            .WithMessage(RecurringPlanWeekdays.Message)
            .OverridePropertyName(nameof(UpdateRecurringPlanInput.Weekdays));
    }
}

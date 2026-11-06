using FluentValidation;
using PersonalHub.Modules.RecurringPlans.Application.Inputs;
using PersonalHub.Modules.RecurringPlans.Application.Validation;

namespace PersonalHub.Modules.RecurringPlans.Application.Commands.CreateRecurringPlan;

public sealed class CreateRecurringPlanCommandValidator : AbstractValidator<CreateRecurringPlanCommand>
{
    public CreateRecurringPlanCommandValidator()
    {
        RuleFor(command => command.Request)
            .SetValidator(new RecurringPlanContentRules<CreateRecurringPlanInput>());

        RuleFor(command => command.Request.Weekdays)
            .Cascade(CascadeMode.Stop)
            .NotNull()
            .NotEmpty()
            .WithMessage("En az bir hafta günü seçilmelidir.")
            .Must(RecurringPlanWeekdays.AreValid)
            .WithMessage(RecurringPlanWeekdays.Message)
            .OverridePropertyName(nameof(CreateRecurringPlanInput.Weekdays));

        RuleFor(command => command.Request.EndDate)
            .GreaterThanOrEqualTo(command => command.Request.StartDate!.Value)
            .When(command => command.Request.StartDate.HasValue && command.Request.EndDate.HasValue)
            .WithMessage("Bitiş tarihi başlangıç tarihinden önce olamaz.")
            .OverridePropertyName(nameof(CreateRecurringPlanInput.EndDate));
    }
}

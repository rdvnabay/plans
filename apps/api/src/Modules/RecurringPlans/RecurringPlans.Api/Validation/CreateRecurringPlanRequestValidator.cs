using FluentValidation;
using PersonalHub.Modules.RecurringPlans.Api.Contracts;
using PersonalHub.Modules.RecurringPlans.Api.Validation;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;

namespace PersonalHub.Modules.RecurringPlans.Api.Validation;

public sealed class CreateRecurringPlanRequestValidator : AbstractValidator<CreateRecurringPlanRequest>
{
    public CreateRecurringPlanRequestValidator()
    {
        Include(new RecurringPlanContentRules<CreateRecurringPlanRequest>());
        RuleFor(request => request.Weekdays).Cascade(CascadeMode.Stop)
            .NotNull()
            .NotEmpty().WithMessage("En az bir hafta günü seçilmelidir.")
            .Must(RecurringPlanWeekdays.AreValid).WithMessage(RecurringPlanWeekdays.Message);
        RuleFor(request => request.EndDate).GreaterThanOrEqualTo(request => request.StartDate!.Value)
            .When(request => request.StartDate.HasValue && request.EndDate.HasValue)
            .WithMessage("Bitiş tarihi başlangıç tarihinden önce olamaz.");
    }
}

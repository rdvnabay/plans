using FluentValidation;
using PersonalHub.Application.Modules.DailyTimeline.Contracts;
using PersonalHub.Application.Modules.RecurringPlans.Contracts;
using PersonalHub.Application.Modules.RecurringPlans.Internal;

namespace PersonalHub.Application.Modules.RecurringPlans.Commands.CreateRecurringPlan;

public sealed class CreateRecurringPlanRequestValidator : AbstractValidator<CreateRecurringPlanRequest>
{
    public CreateRecurringPlanRequestValidator()
    {
        Include(new PlanContentRules<CreateRecurringPlanRequest>());
        RuleFor(request => request.Weekdays).Cascade(CascadeMode.Stop)
            .NotNull()
            .NotEmpty().WithMessage("En az bir hafta günü seçilmelidir.")
            .Must(RecurringPlanWeekdays.AreValid).WithMessage(RecurringPlanWeekdays.Message);
        RuleFor(request => request.EndDate).GreaterThanOrEqualTo(request => request.StartDate!.Value)
            .When(request => request.StartDate.HasValue && request.EndDate.HasValue)
            .WithMessage("Bitiş tarihi başlangıç tarihinden önce olamaz.");
    }
}

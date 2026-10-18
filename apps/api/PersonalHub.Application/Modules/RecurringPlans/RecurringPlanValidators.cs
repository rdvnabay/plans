using FluentValidation;
using PersonalHub.Application.Modules.DailyTimeline;

namespace PersonalHub.Application.Modules.RecurringPlans;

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

internal static class RecurringPlanWeekdays
{
    public const string Message = "Hafta günleri 1 (Pazartesi) ile 7 (Pazar) arasında ve tekrarsız olmalıdır.";

    public static bool AreValid(IReadOnlyList<int> weekdays) =>
        weekdays.All(day => day is >= 1 and <= 7) && weekdays.Distinct().Count() == weekdays.Count;
}

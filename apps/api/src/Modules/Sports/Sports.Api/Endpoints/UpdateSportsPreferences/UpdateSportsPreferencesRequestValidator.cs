using FluentValidation;

namespace PersonalHub.Modules.Sports.Api.Endpoints.UpdateSportsPreferences;

public sealed class UpdateSportsPreferencesRequestValidator : AbstractValidator<UpdateSportsPreferencesRequest>
{
    public UpdateSportsPreferencesRequestValidator()
    {
        RuleFor(request => request.WeeklyMinutesGoal)
            .GreaterThan(0)
            .When(request => request.WeeklyMinutesGoal.HasValue);

        RuleFor(request => request.Plans)
            .NotNull();

        RuleForEach(request => request.Plans).ChildRules(plan =>
        {
            plan.RuleFor(item => item.Id)
                .NotEmpty()
                .MaximumLength(100);

            plan.RuleFor(item => item.Branch)
                .NotEmpty()
                .MaximumLength(100);

            plan.RuleFor(item => item.Weekdays)
                .Cascade(CascadeMode.Stop)
                .NotNull()
                .Must(weekdays =>
                    weekdays.Count is >= 1 and <= 7
                    && weekdays.All(day => day is >= 0 and <= 6)
                    && weekdays.Distinct().Count() == weekdays.Count)
                .WithMessage("Haftanın günleri 0 ile 6 arasında, tekrarsız olmalıdır.");

            plan.RuleFor(item => item.Minutes)
                .GreaterThan(0)
                .When(item => item.Minutes.HasValue);
        });
    }
}
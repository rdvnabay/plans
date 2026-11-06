using FluentValidation;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Application.Validation;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;

public sealed class SaveDailyTimelineDayCommandValidator : AbstractValidator<SaveDailyTimelineDayCommand>
{
    public SaveDailyTimelineDayCommandValidator()
    {
        RuleFor(command => command.UserId).NotEmpty();
        RuleFor(command => command.WakeTime)
            .Must(PlanContentRules<DailyTimelineActivityRequest>.IsValidTime)
            .WithMessage("Uyanma saati HH:mm biçiminde olmalıdır.");
        RuleFor(command => command.SleepTime)
            .Must(PlanContentRules<DailyTimelineActivityRequest>.IsValidTime)
            .WithMessage("Yatış saati HH:mm biçiminde olmalıdır.");
        RuleFor(command => command.Activities)
            .Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(activities => activities.Count <= 100)
            .WithMessage("Bir güne en fazla 100 etkinlik eklenebilir.")
            .Must(activities => activities.Select(activity => activity.Id).Distinct().Count() == activities.Count)
            .WithMessage("Etkinlik kimlikleri tekrar edemez.")
            .Must(activities => activities.Where(activity => activity.RecurringPlanId.HasValue)
                .GroupBy(activity => activity.RecurringPlanId).All(group => group.Count() == 1))
            .WithMessage("Bir tekrar kuralının bir günde yalnızca bir örneği olabilir.");
        RuleForEach(command => command.Activities).SetValidator(new DailyTimelineActivityRequestValidator());
        RuleFor(command => command.HandledRecurringPlanIds)
            .Must(ids => ids!.Count <= 200)
            .When(command => command.HandledRecurringPlanIds is not null)
            .WithMessage("En fazla 200 tekrar kuralı işlenebilir.");
        RuleFor(command => command.Rituals!)
            .SetValidator(new DayRitualsRequestValidator())
            .When(command => command.Rituals is not null);
    }
}

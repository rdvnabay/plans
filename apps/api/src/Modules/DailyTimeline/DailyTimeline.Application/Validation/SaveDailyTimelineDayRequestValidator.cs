using FluentValidation;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Validation;

public sealed class SaveDailyTimelineDayRequestValidator : AbstractValidator<SaveDailyTimelineDayRequest>
{
    public SaveDailyTimelineDayRequestValidator()
    {
        RuleFor(request => request.WakeTime)
            .Must(PlanContentRules<DailyTimelineActivityRequest>.IsValidTime)
            .WithMessage("Uyanma saati HH:mm biçiminde olmalıdır.");
        RuleFor(request => request.SleepTime)
            .Must(PlanContentRules<DailyTimelineActivityRequest>.IsValidTime)
            .WithMessage("Yatış saati HH:mm biçiminde olmalıdır.");
        RuleFor(request => request.Activities)
            .Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(activities => activities.Count <= 100)
            .WithMessage("Bir güne en fazla 100 etkinlik eklenebilir.")
            .Must(activities => activities.Select(activity => activity.Id).Distinct().Count() == activities.Count)
            .WithMessage("Etkinlik kimlikleri tekrar edemez.")
            .Must(activities => activities.Where(activity => activity.RecurringPlanId.HasValue)
                .GroupBy(activity => activity.RecurringPlanId).All(group => group.Count() == 1))
            .WithMessage("Bir tekrar kuralının bir günde yalnızca bir örneği olabilir.");
        RuleForEach(request => request.Activities).SetValidator(new DailyTimelineActivityRequestValidator());
        RuleFor(request => request.HandledRecurringPlanIds)
            .Must(ids => ids!.Count <= 200)
            .When(request => request.HandledRecurringPlanIds is not null)
            .WithMessage("En fazla 200 tekrar kuralı işlenebilir.");
        RuleFor(request => request.Rituals!)
            .SetValidator(new DayRitualsRequestValidator())
            .When(request => request.Rituals is not null);
    }
}

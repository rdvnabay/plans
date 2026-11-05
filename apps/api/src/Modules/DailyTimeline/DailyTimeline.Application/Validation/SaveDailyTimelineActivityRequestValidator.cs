using FluentValidation;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Validation;

public sealed class SaveDailyTimelineActivityRequestValidator : AbstractValidator<SaveDailyTimelineActivityRequest>
{
    public SaveDailyTimelineActivityRequestValidator()
    {
        Include(new PlanContentRules<SaveDailyTimelineActivityRequest>());
        RuleFor(activity => activity.Status).Must(DailyTimelineActivityStatusRules.IsValid)
            .WithMessage("Etkinlik durumu geçerli değil.");
        RuleFor(activity => activity.PagesRead).GreaterThanOrEqualTo(0)
            .When(activity => activity.PagesRead.HasValue);
    }
}

using FluentValidation;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Api.Contracts;

public sealed class SaveDailyTimelineActivityRequestValidator : AbstractValidator<SaveDailyTimelineActivityRequest>
{
    public SaveDailyTimelineActivityRequestValidator()
    {
        Include(new PlanContentRules<SaveDailyTimelineActivityRequest>());
        RuleFor(activity => activity.Status).Must(DailyTimelineActivityRequestValidator.IsValidStatus)
            .WithMessage("Etkinlik durumu geçerli değil.");
        RuleFor(activity => activity.PagesRead).GreaterThanOrEqualTo(0).When(activity => activity.PagesRead.HasValue);
    }
}

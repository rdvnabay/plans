using FluentValidation;
using PersonalHub.Modules.DailyTimeline.Application.Validation;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.AddDailyTimelineActivity;

public sealed class AddDailyTimelineActivityCommandValidator : AbstractValidator<AddDailyTimelineActivityCommand>
{
    public AddDailyTimelineActivityCommandValidator()
    {
        RuleFor(command => command.UserId).NotEmpty();
        Include(new PlanContentRules<AddDailyTimelineActivityCommand>());
        RuleFor(command => command.Status).Must(DailyTimelineActivityStatusRules.IsValid)
            .WithMessage("Etkinlik durumu geçerli değil.");
        RuleFor(command => command.PagesRead).GreaterThanOrEqualTo(0)
            .When(command => command.PagesRead.HasValue);
    }
}

using FluentValidation;
using PersonalHub.Modules.DailyTimeline.Application.Validation;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.UpdateDailyTimelineActivity;

public sealed class UpdateDailyTimelineActivityCommandValidator : AbstractValidator<UpdateDailyTimelineActivityCommand>
{
    public UpdateDailyTimelineActivityCommandValidator()
    {
        RuleFor(command => command.UserId).NotEmpty();
        RuleFor(command => command.ActivityId).NotEmpty();
        Include(new PlanContentRules<UpdateDailyTimelineActivityCommand>());
        RuleFor(command => command.Status).Must(DailyTimelineActivityStatusRules.IsValid)
            .WithMessage("Etkinlik durumu geçerli değil.");
        RuleFor(command => command.PagesRead).GreaterThanOrEqualTo(0)
            .When(command => command.PagesRead.HasValue);
    }
}

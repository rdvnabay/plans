using FluentValidation;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.DeleteDailyTimelineActivity;

public sealed class DeleteDailyTimelineActivityCommandValidator : AbstractValidator<DeleteDailyTimelineActivityCommand>
{
    public DeleteDailyTimelineActivityCommandValidator()
    {
        RuleFor(command => command.UserId).NotEmpty();
        RuleFor(command => command.ActivityId).NotEmpty();
    }
}

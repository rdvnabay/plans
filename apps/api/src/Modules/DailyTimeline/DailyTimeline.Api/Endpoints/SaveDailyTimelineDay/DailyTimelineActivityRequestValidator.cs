using FluentValidation;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.DailyTimeline.Api.Endpoints.Shared;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Api.Endpoints.SaveDailyTimelineDay;

public sealed class DailyTimelineActivityRequestValidator : AbstractValidator<DailyTimelineActivityRequest>
{
    public DailyTimelineActivityRequestValidator()
    {
        Include(new PlanContentRules<DailyTimelineActivityRequest>());

        RuleFor(activity => activity.Id)
            .NotEmpty();

        RuleFor(activity => activity.Status)
            .Must(IsValidStatus)
            .WithMessage("Etkinlik durumu geçerli değil.");

        RuleFor(activity => activity.PagesRead)
            .GreaterThanOrEqualTo(0)
            .When(activity => activity.PagesRead.HasValue);
    }

    private static bool IsValidStatus(string? status) =>
        status is null
        || status.Equals(nameof(DailyTimelineActivityStatus.Planned), StringComparison.OrdinalIgnoreCase)
        || status.Equals(nameof(DailyTimelineActivityStatus.Completed), StringComparison.OrdinalIgnoreCase);
}
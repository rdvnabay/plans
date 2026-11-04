using FluentValidation;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Api.Endpoints.SaveDailyTimelineDay;

public sealed class DayRitualsRequestValidator : AbstractValidator<DayRitualsRequest>
{
    public DayRitualsRequestValidator()
    {
        RuleFor(rituals => rituals.Mood)
            .InclusiveBetween(1, 5)
            .When(rituals => rituals.Mood.HasValue)
            .WithMessage("Ruh hali 1 ile 5 arasında olmalıdır.");

        RuleFor(rituals => rituals.Note)
            .MaximumLength(DailyTimelineDay.MaxNoteLength);

        RuleFor(rituals => rituals.ClosedAt)
            .GreaterThanOrEqualTo(rituals => rituals.StartedAt)
            .When(rituals => rituals.StartedAt.HasValue && rituals.ClosedAt.HasValue)
            .WithMessage("Günün kapanışı başlangıcından önce olamaz.");
    }
}
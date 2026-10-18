using FluentValidation;

namespace PersonalHub.Application.Modules.DailyTimeline;

public sealed class SaveDailyTimelineDayRequestValidator : AbstractValidator<SaveDailyTimelineDayRequest>
{
    public SaveDailyTimelineDayRequestValidator()
    {
        RuleFor(request => request.WakeTime).Must(IsValidTime).WithMessage("Uyanma saati HH:mm biçiminde olmalıdır.");
        RuleFor(request => request.SleepTime).Must(IsValidTime).WithMessage("Yatış saati HH:mm biçiminde olmalıdır.");
        RuleFor(request => request.Activities).Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(activities => activities.Count <= 100)
            .WithMessage("Bir güne en fazla 100 etkinlik eklenebilir.")
            .Must(activities => activities.Select(activity => activity.Id).Distinct().Count() == activities.Count)
            .WithMessage("Etkinlik kimlikleri tekrar edemez.")
            .Must(activities => activities.Where(activity => activity.RecurringPlanId.HasValue)
                .GroupBy(activity => activity.RecurringPlanId).All(group => group.Count() == 1))
            .WithMessage("Bir tekrar kuralının bir günde yalnızca bir örneği olabilir.");
        RuleForEach(request => request.Activities).SetValidator(new DailyTimelineActivityRequestValidator());
        RuleFor(request => request.HandledRecurringPlanIds).Must(ids => ids!.Count <= 200)
            .When(request => request.HandledRecurringPlanIds is not null)
            .WithMessage("En fazla 200 tekrar kuralı işlenebilir.");
        RuleFor(request => request.Rituals!).SetValidator(new DayRitualsRequestValidator()).When(request => request.Rituals is not null);
    }

    internal static bool IsValidTime(string? value) => PlanContentRules<DailyTimelineActivityRequest>.IsValidTime(value);
}

public sealed class DayRitualsRequestValidator : AbstractValidator<DayRitualsRequest>
{
    public DayRitualsRequestValidator()
    {
        RuleFor(rituals => rituals.Mood).InclusiveBetween(1, 5).When(rituals => rituals.Mood.HasValue)
            .WithMessage("Ruh hali 1 ile 5 arasında olmalıdır.");
        RuleFor(rituals => rituals.Note).MaximumLength(Domain.Entities.DailyTimelineDay.MaxNoteLength);
        RuleFor(rituals => rituals.ClosedAt).GreaterThanOrEqualTo(rituals => rituals.StartedAt)
            .When(rituals => rituals.StartedAt.HasValue && rituals.ClosedAt.HasValue)
            .WithMessage("Günün kapanışı başlangıcından önce olamaz.");
    }
}

public sealed class DailyTimelineActivityRequestValidator : AbstractValidator<DailyTimelineActivityRequest>
{
    public DailyTimelineActivityRequestValidator()
    {
        Include(new PlanContentRules<DailyTimelineActivityRequest>());
        RuleFor(activity => activity.Id).NotEmpty();
        RuleFor(activity => activity.Status).Must(IsValidStatus).WithMessage("Etkinlik durumu geçerli değil.");
        RuleFor(activity => activity.PagesRead).GreaterThanOrEqualTo(0).When(activity => activity.PagesRead.HasValue);
    }

    internal static bool IsValidStatus(string? status) =>
        status is null ||
        status.Equals("planned", StringComparison.OrdinalIgnoreCase) ||
        status.Equals("completed", StringComparison.OrdinalIgnoreCase);
}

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

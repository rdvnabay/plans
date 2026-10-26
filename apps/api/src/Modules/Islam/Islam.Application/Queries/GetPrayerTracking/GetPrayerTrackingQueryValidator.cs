using FluentValidation;

namespace PersonalHub.Modules.Islam.Application.Queries.GetPrayerTracking;

public sealed class GetPrayerTrackingQueryValidator : AbstractValidator<GetPrayerTrackingQuery>
{
    public GetPrayerTrackingQueryValidator()
    {
        RuleFor(query => query.From).Must(date => date != default).WithMessage("Başlangıç tarihi gereklidir.");
        RuleFor(query => query.To).Must(date => date != default).WithMessage("Bitiş tarihi gereklidir.");
        RuleFor(query => query).Must(query => query.From <= query.To)
            .WithMessage("Başlangıç tarihi bitiş tarihinden sonra olamaz.");
        RuleFor(query => query).Must(query => query.To.DayNumber - query.From.DayNumber < 366)
            .WithMessage("Tek seferde en fazla 366 günlük namaz takibi alınabilir.");
    }
}

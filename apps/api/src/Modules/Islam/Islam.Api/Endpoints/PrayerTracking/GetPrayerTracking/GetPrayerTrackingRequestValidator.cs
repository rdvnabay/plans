using FluentValidation;

namespace PersonalHub.Modules.Islam.Api.Endpoints.PrayerTracking.GetPrayerTracking;

public sealed class GetPrayerTrackingRequestValidator : AbstractValidator<GetPrayerTrackingRequest>
{
    public GetPrayerTrackingRequestValidator()
    {
        RuleFor(request => request.From)
            .Must(date => date != default)
            .WithMessage("Başlangıç tarihi gereklidir.");

        RuleFor(request => request.To)
            .Must(date => date != default)
            .WithMessage("Bitiş tarihi gereklidir.");

        RuleFor(request => request)
            .Must(request => request.From <= request.To)
            .WithMessage("Başlangıç tarihi bitiş tarihinden sonra olamaz.");

        RuleFor(request => request)
            .Must(request => request.To.DayNumber - request.From.DayNumber < 366)
            .WithMessage("Tek seferde en fazla 366 günlük namaz takibi alınabilir.");
    }
}

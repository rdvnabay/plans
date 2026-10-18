using FluentValidation;

namespace PersonalHub.Application.Modules.Islam.Contracts;

public sealed class UpsertPrayerTrackingRequestValidator : AbstractValidator<UpsertPrayerTrackingRequest>
{
    public UpsertPrayerTrackingRequestValidator()
    {
        RuleFor(request => request.Date).Must(date => date != default).WithMessage("Geçerli bir gün seçilmelidir.");
    }
}

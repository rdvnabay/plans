using FluentValidation;

namespace PersonalHub.Modules.Islam.Application.Contracts;

public sealed class UpsertPrayerTrackingRequestValidator : AbstractValidator<UpsertPrayerTrackingRequest>
{
    public UpsertPrayerTrackingRequestValidator()
    {
        RuleFor(request => request.Date).Must(date => date != default).WithMessage("Geçerli bir gün seçilmelidir.");
    }
}

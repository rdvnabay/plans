using FluentValidation;

namespace PersonalHub.Modules.Islam.Application.Commands.UpsertPrayerTracking;

public sealed class UpsertPrayerTrackingCommandValidator : AbstractValidator<UpsertPrayerTrackingCommand>
{
    public UpsertPrayerTrackingCommandValidator()
    {
        RuleFor(command => command.UserId).NotEmpty();
        RuleFor(command => command.Date).Must(date => date != default).WithMessage("Geçerli bir gün seçilmelidir.");
    }
}

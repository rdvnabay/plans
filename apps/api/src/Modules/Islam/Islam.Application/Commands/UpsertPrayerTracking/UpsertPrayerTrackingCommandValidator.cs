using FluentValidation;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.UpsertPrayerTracking;

public sealed class UpsertPrayerTrackingCommandValidator : AbstractValidator<UpsertPrayerTrackingCommand>
{
    public UpsertPrayerTrackingCommandValidator()
    {
        RuleFor(command => command.UserId).NotEmpty();
        RuleFor(command => command.Request).SetValidator(new UpsertPrayerTrackingRequestValidator());
    }
}

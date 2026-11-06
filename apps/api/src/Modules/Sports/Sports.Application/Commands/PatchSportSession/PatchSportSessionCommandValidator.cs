using FluentValidation;

namespace PersonalHub.Modules.Sports.Application.Commands.PatchSportSession;

public sealed class PatchSportSessionCommandValidator : AbstractValidator<PatchSportSessionCommand>
{
    public PatchSportSessionCommandValidator()
    {
        RuleFor(command => command.Branch)
            .NotNull()
            .When(command => command.BranchSpecified);

        RuleFor(command => command.Branch)
            .NotEmpty()
            .MaximumLength(100)
            .When(command => command.Branch is not null);

        RuleFor(command => command.DurationMinutes)
            .NotNull()
            .When(command => command.DurationMinutesSpecified);

        RuleFor(command => command.DurationMinutes)
            .InclusiveBetween(1, 1440)
            .When(command => command.DurationMinutes.HasValue);

        RuleFor(command => command.SessionDate)
            .NotNull()
            .When(command => command.SessionDateSpecified);

        RuleFor(command => command.DistanceKm)
            .GreaterThanOrEqualTo(0)
            .When(command => command.DistanceKm.HasValue);

        RuleFor(command => command.CaloriesBurned)
            .GreaterThanOrEqualTo(0)
            .When(command => command.CaloriesBurned.HasValue);

        RuleFor(command => command.Notes)
            .MaximumLength(2000)
            .When(command => command.Notes is not null);

        RuleFor(command => command)
            .Must(command =>
                command.Branch is not null
                || command.DurationMinutes.HasValue
                || command.DistanceKm.HasValue
                || command.CaloriesBurned.HasValue
                || command.Notes is not null
                || command.SessionDate.HasValue
                || command.DistanceKmSpecified
                || command.CaloriesBurnedSpecified
                || command.NotesSpecified)
            .WithMessage("Değiştirilecek en az bir alan gönderilmelidir.");
    }
}

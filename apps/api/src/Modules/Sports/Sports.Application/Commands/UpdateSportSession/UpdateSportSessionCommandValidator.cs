using FluentValidation;

namespace PersonalHub.Modules.Sports.Application.Commands.UpdateSportSession;

public sealed class UpdateSportSessionCommandValidator : AbstractValidator<UpdateSportSessionCommand>
{
    public UpdateSportSessionCommandValidator()
    {
        RuleFor(command => command.Branch)
            .NotEmpty()
            .MaximumLength(100);

        RuleFor(command => command.DurationMinutes)
            .InclusiveBetween(1, 1440);

        RuleFor(command => command.DistanceKm)
            .GreaterThanOrEqualTo(0)
            .When(command => command.DistanceKm.HasValue);

        RuleFor(command => command.CaloriesBurned)
            .GreaterThanOrEqualTo(0)
            .When(command => command.CaloriesBurned.HasValue);

        RuleFor(command => command.Notes)
            .MaximumLength(2000);
    }
}

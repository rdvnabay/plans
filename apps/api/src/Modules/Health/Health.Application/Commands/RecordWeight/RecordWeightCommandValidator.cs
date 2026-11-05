using FluentValidation;

namespace PersonalHub.Modules.Health.Application.Commands.RecordWeight;

public sealed class RecordWeightCommandValidator : AbstractValidator<RecordWeightCommand>
{
    public RecordWeightCommandValidator()
    {
        RuleFor(command => command.WeightKg)
            .InclusiveBetween(20, 500)
            .WithMessage("Kilo 20 ile 500 kg arasında olmalıdır.");

        RuleFor(command => command.Note)
            .MaximumLength(240);
    }
}

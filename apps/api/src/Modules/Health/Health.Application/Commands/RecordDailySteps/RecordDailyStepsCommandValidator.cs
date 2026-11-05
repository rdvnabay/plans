using FluentValidation;

namespace PersonalHub.Modules.Health.Application.Commands.RecordDailySteps;

public sealed class RecordDailyStepsCommandValidator : AbstractValidator<RecordDailyStepsCommand>
{
    public RecordDailyStepsCommandValidator()
    {
        RuleFor(command => command.Steps)
            .InclusiveBetween(0, 200_000)
            .WithMessage("Adım sayısı 0 ile 200000 arasında olmalıdır.");
    }
}

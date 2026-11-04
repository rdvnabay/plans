using FluentValidation;

namespace PersonalHub.Modules.Health.Api.Endpoints.RecordDailySteps;

public sealed class RecordDailyStepsRequestValidator : AbstractValidator<RecordDailyStepsRequest>
{
    public RecordDailyStepsRequestValidator()
    {
        RuleFor(request => request.Steps)
            .InclusiveBetween(0, 200_000)
            .WithMessage("Adım sayısı 0 ile 200000 arasında olmalıdır.");
    }
}

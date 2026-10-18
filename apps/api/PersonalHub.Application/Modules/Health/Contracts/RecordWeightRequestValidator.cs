using FluentValidation;

namespace PersonalHub.Application.Modules.Health.Contracts;

public sealed class RecordWeightRequestValidator : AbstractValidator<RecordWeightRequest>
{
    public RecordWeightRequestValidator()
    {
        RuleFor(request => request.WeightKg)
            .InclusiveBetween(20, 500)
            .WithMessage("Kilo 20 ile 500 kg arasında olmalıdır.");
        RuleFor(request => request.Note).MaximumLength(240);
    }
}

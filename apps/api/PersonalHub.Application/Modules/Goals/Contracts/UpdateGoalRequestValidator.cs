using FluentValidation;
using PersonalHub.Application.Modules.Goals.Contracts;

namespace PersonalHub.Application.Modules.Goals.Contracts;

public sealed class UpdateGoalRequestValidator : AbstractValidator<UpdateGoalRequest>
{
    private static readonly string[] PeriodTypes = ["weekly", "monthly"];

    public UpdateGoalRequestValidator()
    {
        RuleFor(request => request.Title).NotEmpty().MaximumLength(200);
        RuleFor(request => request.PeriodType)
            .Must(value => PeriodTypes.Contains(value, StringComparer.OrdinalIgnoreCase));
        RuleFor(request => request.TargetMinutes).InclusiveBetween(1, 100000);
    }
}

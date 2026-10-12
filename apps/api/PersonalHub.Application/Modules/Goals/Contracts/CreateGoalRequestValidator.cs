using FluentValidation;
using PersonalHub.Application.Modules.Goals.Contracts;

namespace PersonalHub.Application.Modules.Goals.Contracts;

public sealed class CreateGoalRequestValidator : AbstractValidator<CreateGoalRequest>
{
    private static readonly string[] ModuleKeys = ["exam", "library", "sports", "islam", "language", "tech"];
    private static readonly string[] PeriodTypes = ["weekly", "monthly"];

    public CreateGoalRequestValidator()
    {
        RuleFor(request => request.ModuleKey).Must(value => ModuleKeys.Contains(value, StringComparer.OrdinalIgnoreCase));
        RuleFor(request => request.Title).NotEmpty().MaximumLength(200);
        RuleFor(request => request.PeriodType).Must(value => PeriodTypes.Contains(value, StringComparer.OrdinalIgnoreCase));
        RuleFor(request => request.TargetMinutes).InclusiveBetween(1, 100000);
    }
}

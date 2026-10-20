using FluentValidation;
using PersonalHub.Application.Modules.Goals.Contracts;
using PersonalHub.Domain.Goals;

namespace PersonalHub.Application.Modules.Goals.Contracts;

public sealed class UpdateGoalRequestValidator : AbstractValidator<UpdateGoalRequest>
{
    public UpdateGoalRequestValidator()
    {
        RuleFor(request => request.Title).NotEmpty().MaximumLength(200);
        RuleFor(request => request.PeriodType)
            .Must(value => GoalPeriods.All.Contains(value, StringComparer.OrdinalIgnoreCase));
        RuleFor(request => request.TargetMinutes).InclusiveBetween(1, 100000);
    }
}

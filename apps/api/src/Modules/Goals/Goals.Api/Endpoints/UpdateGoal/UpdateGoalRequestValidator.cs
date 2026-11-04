using FluentValidation;
using PersonalHub.Domain.Goals;
using PersonalHub.Modules.Goals.Application.Contracts;

namespace PersonalHub.Modules.Goals.Api.Endpoints.UpdateGoal;

public sealed class UpdateGoalRequestValidator : AbstractValidator<UpdateGoalRequest>
{
    public UpdateGoalRequestValidator()
    {
        RuleFor(request => request.Title)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(request => request.PeriodType)
            .Must(value => GoalPeriods.All.Contains(value, StringComparer.OrdinalIgnoreCase));

        RuleFor(request => request.TargetMinutes)
            .InclusiveBetween(1, 100000);
    }
}

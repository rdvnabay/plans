using FluentValidation;

namespace PersonalHub.Modules.Sports.Api.Endpoints.UpdateSportSession;

public sealed class UpdateSportSessionRequestValidator : AbstractValidator<UpdateSportSessionRequest>
{
    public UpdateSportSessionRequestValidator()
    {
        RuleFor(request => request.Branch)
            .NotEmpty()
            .MaximumLength(100);

        RuleFor(request => request.DurationMinutes)
            .InclusiveBetween(1, 1440);

        RuleFor(request => request.DistanceKm)
            .GreaterThanOrEqualTo(0)
            .When(request => request.DistanceKm.HasValue);

        RuleFor(request => request.CaloriesBurned)
            .GreaterThanOrEqualTo(0)
            .When(request => request.CaloriesBurned.HasValue);

        RuleFor(request => request.Notes)
            .MaximumLength(2000);
    }
}
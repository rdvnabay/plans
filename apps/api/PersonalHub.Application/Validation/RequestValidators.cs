using FluentValidation;
using PersonalHub.Application.DTOs;

namespace PersonalHub.Application.Validation;

public sealed class CreateSportSessionRequestValidator : AbstractValidator<CreateSportSessionRequest>
{
    public CreateSportSessionRequestValidator()
    {
        RuleFor(request => request.Branch).NotEmpty().MaximumLength(100);
        RuleFor(request => request.DurationMinutes).InclusiveBetween(0, 1440);
        RuleFor(request => request.DistanceKm).GreaterThanOrEqualTo(0).When(request => request.DistanceKm.HasValue);
        RuleFor(request => request.CaloriesBurned).GreaterThanOrEqualTo(0).When(request => request.CaloriesBurned.HasValue);
        RuleFor(request => request.Notes).MaximumLength(2000);
    }
}

public sealed class UpdateSportSessionRequestValidator : AbstractValidator<UpdateSportSessionRequest>
{
    public UpdateSportSessionRequestValidator()
    {
        RuleFor(request => request.Branch).NotEmpty().MaximumLength(100);
        RuleFor(request => request.DurationMinutes).InclusiveBetween(0, 1440);
        RuleFor(request => request.DistanceKm).GreaterThanOrEqualTo(0).When(request => request.DistanceKm.HasValue);
        RuleFor(request => request.CaloriesBurned).GreaterThanOrEqualTo(0).When(request => request.CaloriesBurned.HasValue);
        RuleFor(request => request.Notes).MaximumLength(2000);
    }
}

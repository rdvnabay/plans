using FluentValidation;

namespace PersonalHub.Modules.Sports.Api.Endpoints.PatchSportSession;

public sealed class PatchSportSessionRequestValidator : AbstractValidator<PatchSportSessionRequest>
{
    public PatchSportSessionRequestValidator()
    {
        RuleFor(request => request.Branch)
            .NotNull()
            .When(request => request.BranchSpecified);

        RuleFor(request => request.Branch)
            .NotEmpty()
            .MaximumLength(100)
            .When(request => request.Branch is not null);

        RuleFor(request => request.DurationMinutes)
            .NotNull()
            .When(request => request.DurationMinutesSpecified);

        RuleFor(request => request.DurationMinutes)
            .InclusiveBetween(1, 1440)
            .When(request => request.DurationMinutes.HasValue);

        RuleFor(request => request.SessionDate)
            .NotNull()
            .When(request => request.SessionDateSpecified);

        RuleFor(request => request.DistanceKm)
            .GreaterThanOrEqualTo(0)
            .When(request => request.DistanceKm.HasValue);

        RuleFor(request => request.CaloriesBurned)
            .GreaterThanOrEqualTo(0)
            .When(request => request.CaloriesBurned.HasValue);

        RuleFor(request => request.Notes)
            .MaximumLength(2000)
            .When(request => request.Notes is not null);

        RuleFor(request => request)
            .Must(request =>
                request.Branch is not null
                || request.DurationMinutes.HasValue
                || request.DistanceKm.HasValue
                || request.CaloriesBurned.HasValue
                || request.Notes is not null
                || request.SessionDate.HasValue
                || request.DistanceKmSpecified
                || request.CaloriesBurnedSpecified
                || request.NotesSpecified)
            .WithMessage("Değiştirilecek en az bir alan gönderilmelidir.");
    }
}
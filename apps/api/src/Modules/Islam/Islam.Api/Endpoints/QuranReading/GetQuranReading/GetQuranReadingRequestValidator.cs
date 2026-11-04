using FluentValidation;

namespace PersonalHub.Modules.Islam.Api.Endpoints.QuranReading.GetQuranReading;

public sealed class GetQuranReadingRequestValidator : AbstractValidator<GetQuranReadingRequest>
{
    public GetQuranReadingRequestValidator()
    {
        RuleFor(request => request.From).NotEmpty();
        RuleFor(request => request.To).GreaterThanOrEqualTo(request => request.From);
        RuleFor(request => request)
            .Must(request => request.To.DayNumber - request.From.DayNumber <= 366)
            .WithMessage("The requested date range cannot exceed 367 days.");
    }
}

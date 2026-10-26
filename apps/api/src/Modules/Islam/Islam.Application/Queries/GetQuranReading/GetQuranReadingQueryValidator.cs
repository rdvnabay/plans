using FluentValidation;

namespace PersonalHub.Modules.Islam.Application.Queries.GetQuranReading;

public sealed class GetQuranReadingQueryValidator : AbstractValidator<GetQuranReadingQuery>
{
    public GetQuranReadingQueryValidator()
    {
        RuleFor(query => query.From).NotEmpty();
        RuleFor(query => query.To).GreaterThanOrEqualTo(query => query.From);
        RuleFor(query => query).Must(query => query.To.DayNumber - query.From.DayNumber <= 366)
            .WithMessage("The requested date range cannot exceed 367 days.");
    }
}

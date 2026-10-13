using FluentValidation;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Modules.Islam.Queries.GetQuranReading;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Validation;

public sealed class RecordQuranReadingRequestValidator : AbstractValidator<RecordQuranReadingRequest>
{
    public RecordQuranReadingRequestValidator()
    {
        RuleFor(request => request.Date).NotEmpty();
        RuleFor(request => request.LastPage).InclusiveBetween(1, QuranReadingProgressDay.TotalPages);
    }
}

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

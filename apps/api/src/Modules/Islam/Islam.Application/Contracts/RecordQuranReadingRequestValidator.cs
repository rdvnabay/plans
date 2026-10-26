using FluentValidation;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Application.Contracts;

public sealed class RecordQuranReadingRequestValidator : AbstractValidator<RecordQuranReadingRequest>
{
    public RecordQuranReadingRequestValidator()
    {
        RuleFor(request => request.Date).NotEmpty();
        RuleFor(request => request.LastPage).InclusiveBetween(1, QuranReadingProgressDay.TotalPages);
    }
}

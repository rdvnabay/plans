using FluentValidation;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Application.Modules.Islam.Contracts;

public sealed class RecordQuranReadingRequestValidator : AbstractValidator<RecordQuranReadingRequest>
{
    public RecordQuranReadingRequestValidator()
    {
        RuleFor(request => request.Date).NotEmpty();
        RuleFor(request => request.LastPage).InclusiveBetween(1, QuranReadingProgressDay.TotalPages);
    }
}

using FluentValidation;
using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Application.Commands.RecordQuranReadingProgress;

public sealed class RecordQuranReadingProgressCommandValidator : AbstractValidator<RecordQuranReadingProgressCommand>
{
    public RecordQuranReadingProgressCommandValidator()
    {
        RuleFor(command => command.UserId).NotEmpty();
        RuleFor(command => command.Date).NotEmpty();
        RuleFor(command => command.LastPage).InclusiveBetween(1, QuranReadingProgressDay.TotalPages);
    }
}

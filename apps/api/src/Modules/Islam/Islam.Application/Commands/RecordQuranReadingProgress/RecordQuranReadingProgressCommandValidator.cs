using FluentValidation;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.RecordQuranReadingProgress;

public sealed class RecordQuranReadingProgressCommandValidator : AbstractValidator<RecordQuranReadingProgressCommand>
{
    public RecordQuranReadingProgressCommandValidator()
    {
        RuleFor(command => command.UserId).NotEmpty();
        RuleFor(command => command.Request).SetValidator(new RecordQuranReadingRequestValidator());
    }
}

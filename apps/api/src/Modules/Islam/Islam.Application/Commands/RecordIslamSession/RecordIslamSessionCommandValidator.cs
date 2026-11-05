using FluentValidation;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.RecordIslamSession;

public sealed class RecordIslamSessionCommandValidator : AbstractValidator<RecordIslamSessionCommand>
{
    public RecordIslamSessionCommandValidator()
    {
        RuleFor(command => command.UserId).NotEmpty();
        RuleFor(command => command.Request).SetValidator(new CreateIslamSessionRequestValidator());
    }
}

using FluentValidation;
using PersonalHub.Application.Modules.Islam.Contracts;

namespace PersonalHub.Application.Modules.Islam.RecordSession;

public sealed class CreateIslamSessionRequestValidator : AbstractValidator<CreateIslamSessionRequest>
{
    public CreateIslamSessionRequestValidator()
    {
        RuleFor(request => request.TopicId).NotEmpty().MaximumLength(100);
        RuleFor(request => request.TopicTitle).NotEmpty().MaximumLength(200);
        RuleFor(request => request.DurationMinutes).InclusiveBetween(1, 1440);
        RuleFor(request => request.Notes).MaximumLength(2000);
        RuleFor(request => request.ReferenceSource).MaximumLength(500);
    }
}

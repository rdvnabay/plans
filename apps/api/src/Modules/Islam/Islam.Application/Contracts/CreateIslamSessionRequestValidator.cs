using FluentValidation;

namespace PersonalHub.Modules.Islam.Application.Contracts;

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

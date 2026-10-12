using FluentValidation;
using PersonalHub.Application.Modules.Islam.Contracts;

namespace PersonalHub.Application.Modules.Islam.Notes;

public sealed class CreateIslamNoteRequestValidator : AbstractValidator<CreateIslamNoteRequest>
{
    public CreateIslamNoteRequestValidator()
    {
        RuleFor(request => request.TopicId).NotEmpty().MaximumLength(100);
        RuleFor(request => request.Title).NotEmpty().MaximumLength(200);
        RuleFor(request => request.Content).NotEmpty().MaximumLength(10000);
        RuleFor(request => request.ReferenceSource).MaximumLength(500);
    }
}

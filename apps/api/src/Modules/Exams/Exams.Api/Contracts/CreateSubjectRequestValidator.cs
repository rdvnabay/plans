using FluentValidation;

namespace PersonalHub.Modules.Exams.Api.Contracts;

public sealed class CreateSubjectRequestValidator : AbstractValidator<CreateSubjectRequest>
{
    public CreateSubjectRequestValidator()
    {
        RuleFor(request => request.Name).NotEmpty().MaximumLength(100);
        RuleFor(request => request.Icon).MaximumLength(50);
    }
}

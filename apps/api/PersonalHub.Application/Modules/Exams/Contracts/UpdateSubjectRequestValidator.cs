using FluentValidation;

namespace PersonalHub.Application.Modules.Exams.Contracts;

public sealed class UpdateSubjectRequestValidator : AbstractValidator<UpdateSubjectRequest>
{
    public UpdateSubjectRequestValidator()
    {
        RuleFor(request => request.Name).NotEmpty().MaximumLength(100);
        RuleFor(request => request.Icon).MaximumLength(50);
    }
}

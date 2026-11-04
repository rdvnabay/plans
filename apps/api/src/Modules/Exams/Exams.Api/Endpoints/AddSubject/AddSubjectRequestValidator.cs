using FluentValidation;

namespace PersonalHub.Modules.Exams.Api.Endpoints.AddSubject;

public sealed class AddSubjectRequestValidator : AbstractValidator<AddSubjectRequest>
{
    public AddSubjectRequestValidator()
    {
        RuleFor(request => request.Name)
            .NotEmpty()
            .MaximumLength(100);

        RuleFor(request => request.Icon)
            .MaximumLength(50);
    }
}
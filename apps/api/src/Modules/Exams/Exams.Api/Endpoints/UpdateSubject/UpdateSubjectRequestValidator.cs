using FluentValidation;

namespace PersonalHub.Modules.Exams.Api.Endpoints.UpdateSubject;

public sealed class UpdateSubjectRequestValidator : AbstractValidator<UpdateSubjectRequest>
{
    public UpdateSubjectRequestValidator()
    {
        RuleFor(request => request.Name)
            .NotEmpty()
            .MaximumLength(100);

        RuleFor(request => request.Icon)
            .MaximumLength(50);
    }
}
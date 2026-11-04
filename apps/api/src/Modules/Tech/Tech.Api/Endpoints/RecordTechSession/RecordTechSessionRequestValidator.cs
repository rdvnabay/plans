using FluentValidation;

namespace PersonalHub.Modules.Tech.Api.Endpoints.RecordTechSession;

public sealed class RecordTechSessionRequestValidator : AbstractValidator<RecordTechSessionRequest>
{
    public RecordTechSessionRequestValidator()
    {
        RuleFor(request => request.TopicId)
            .NotEmpty()
            .MaximumLength(100);

        RuleFor(request => request.TopicTitle)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(request => request.DurationMinutes)
            .InclusiveBetween(1, 1440);

        RuleFor(request => request.Notes)
            .MaximumLength(2000);
    }
}
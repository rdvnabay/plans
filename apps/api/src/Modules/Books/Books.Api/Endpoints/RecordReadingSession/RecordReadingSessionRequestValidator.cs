using FluentValidation;

namespace PersonalHub.Modules.Books.Api.Endpoints.RecordReadingSession;

public sealed class RecordReadingSessionRequestValidator : AbstractValidator<RecordReadingSessionRequest>
{
    public RecordReadingSessionRequestValidator()
    {
        RuleFor(request => request.NewCurrentPage).GreaterThanOrEqualTo(0);
        RuleFor(request => request.DurationMinutes).InclusiveBetween(0, 1440);
        RuleFor(request => request.Notes).MaximumLength(2000);
        RuleFor(request => request.StartPage).GreaterThanOrEqualTo(0).When(request => request.StartPage.HasValue);
        RuleFor(request => request.EndPage).GreaterThanOrEqualTo(0).When(request => request.EndPage.HasValue);
        RuleFor(request => request.EndPage)
            .GreaterThanOrEqualTo(request => request.StartPage!.Value)
            .When(request => request.StartPage.HasValue && request.EndPage.HasValue);
        RuleFor(request => request.EndPage)
            .LessThanOrEqualTo(request => request.NewCurrentPage)
            .When(request => request.EndPage.HasValue);
    }
}

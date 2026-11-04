using FluentValidation;

namespace PersonalHub.Modules.StudySessions.Api.Endpoints.UpdateExamStudySession;

public sealed class UpdateExamStudySessionRequestValidator : AbstractValidator<UpdateExamStudySessionRequest>
{
    public UpdateExamStudySessionRequestValidator()
    {
        RuleFor(request => request.DurationMinutes)
            .InclusiveBetween(0, 1440);

        RuleFor(request => request.CorrectCount)
            .InclusiveBetween(0, 100_000);

        RuleFor(request => request.IncorrectCount)
            .InclusiveBetween(0, 100_000);

        RuleFor(request => request.EmptyCount)
            .InclusiveBetween(0, 100_000);

        RuleFor(request => request)
            .Must(request =>
                (long)request.CorrectCount
                + request.IncorrectCount
                + request.EmptyCount <= 100_000)
            .WithMessage("Toplam soru sayısı 100.000 değerini aşamaz.");

        RuleFor(request => request.Notes)
            .MaximumLength(2000);
    }
}
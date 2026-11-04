using FluentValidation;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;

namespace PersonalHub.Modules.StudySessions.Api.Endpoints.CreateStudySession;

public sealed class CreateStudySessionRequestValidator : AbstractValidator<CreateStudySessionRequest>
{
    public CreateStudySessionRequestValidator()
    {
        RuleFor(request => request.ModuleType)
            .IsInEnum();

        RuleFor(request => request.SubjectId)
            .NotEmpty()
            .MaximumLength(100);

        RuleFor(request => request.SubjectName)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(request => request.DurationMinutes)
            .GreaterThanOrEqualTo(0)
            .Must((request, duration) =>
                duration > 0 || request.ModuleType == ModuleType.Exam)
            .WithMessage("Sınav çalışması dışında süre sıfırdan büyük olmalıdır.");

        RuleFor(request => request.CorrectCount)
            .GreaterThanOrEqualTo(0)
            .When(request => request.CorrectCount.HasValue);

        RuleFor(request => request.IncorrectCount)
            .GreaterThanOrEqualTo(0)
            .When(request => request.IncorrectCount.HasValue);

        RuleFor(request => request.EmptyCount)
            .GreaterThanOrEqualTo(0)
            .When(request => request.EmptyCount.HasValue);

        RuleFor(request => request.TotalCount)
            .GreaterThanOrEqualTo(0)
            .When(request => request.TotalCount.HasValue);

        RuleFor(request => request.Notes)
            .MaximumLength(2000);

        RuleFor(request => request)
            .Must(QuestionCountsMatch)
            .WithMessage("Doğru, yanlış ve boş soru sayılarının toplamı toplam soru sayısına eşit olmalıdır.");
    }

    private static bool QuestionCountsMatch(CreateStudySessionRequest request)
    {
        if (!request.TotalCount.HasValue)
        {
            return true;
        }

        var correct = request.CorrectCount ?? 0;
        var incorrect = request.IncorrectCount ?? 0;
        var empty = request.EmptyCount
            ?? Math.Max(0, request.TotalCount.Value - correct - incorrect);

        return correct + incorrect + empty == request.TotalCount.Value;
    }
}
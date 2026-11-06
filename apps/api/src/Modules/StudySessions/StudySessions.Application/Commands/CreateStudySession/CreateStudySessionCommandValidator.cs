using FluentValidation;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;

namespace PersonalHub.Modules.StudySessions.Application.Commands.CreateStudySession;

public sealed class CreateStudySessionCommandValidator : AbstractValidator<CreateStudySessionCommand>
{
    public CreateStudySessionCommandValidator()
    {
        RuleFor(command => command.ModuleType)
            .IsInEnum();

        RuleFor(command => command.SubjectId)
            .NotEmpty()
            .MaximumLength(100);

        RuleFor(command => command.SubjectName)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(command => command.DurationMinutes)
            .GreaterThanOrEqualTo(0)
            .Must((command, duration) =>
                duration > 0 || command.ModuleType == ModuleType.Exam)
            .WithMessage("Sınav çalışması dışında süre sıfırdan büyük olmalıdır.");

        RuleFor(command => command.CorrectCount)
            .GreaterThanOrEqualTo(0)
            .When(command => command.CorrectCount.HasValue);

        RuleFor(command => command.IncorrectCount)
            .GreaterThanOrEqualTo(0)
            .When(command => command.IncorrectCount.HasValue);

        RuleFor(command => command.EmptyCount)
            .GreaterThanOrEqualTo(0)
            .When(command => command.EmptyCount.HasValue);

        RuleFor(command => command.TotalCount)
            .GreaterThanOrEqualTo(0)
            .When(command => command.TotalCount.HasValue);

        RuleFor(command => command.Notes)
            .MaximumLength(2000);

        RuleFor(command => command)
            .Must(QuestionCountsMatch)
            .WithMessage("Doğru, yanlış ve boş soru sayılarının toplamı toplam soru sayısına eşit olmalıdır.");
    }

    private static bool QuestionCountsMatch(CreateStudySessionCommand command)
    {
        if (!command.TotalCount.HasValue)
        {
            return true;
        }

        var correct = command.CorrectCount ?? 0;
        var incorrect = command.IncorrectCount ?? 0;
        var empty = command.EmptyCount
            ?? Math.Max(0, command.TotalCount.Value - correct - incorrect);

        return correct + incorrect + empty == command.TotalCount.Value;
    }
}

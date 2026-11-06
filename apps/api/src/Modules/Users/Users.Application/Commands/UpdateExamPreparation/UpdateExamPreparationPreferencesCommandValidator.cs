using FluentValidation;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Users.Application.Commands.UpdateExamPreparation;

public sealed class UpdateExamPreparationPreferencesCommandValidator : AbstractValidator<UpdateExamPreparationPreferencesCommand>
{
    public UpdateExamPreparationPreferencesCommandValidator()
    {
        RuleFor(command => command.ExamType)
            .Must(examType => ExamTypeKeys.All.Contains(examType, StringComparer.Ordinal))
            .WithMessage("Sınav türü TYT, AYT, KPSS veya LGS olmalıdır.");
        RuleFor(command => command.TargetNet)
            .InclusiveBetween(0, 1000)
            .When(command => command.TargetNet.HasValue);
        RuleFor(command => command.ExamDate)
            .Must(examDate => !examDate.HasValue || examDate.Value.Year is >= 2020 and <= 2100)
            .WithMessage("Sınav tarihi 2020 ile 2100 arasında olmalıdır.");
    }
}

using FluentValidation;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Application.Modules.UserPreferences.Contracts;

public sealed class UpdateExamPreparationPreferencesRequestValidator : AbstractValidator<UpdateExamPreparationPreferencesRequest>
{
    public UpdateExamPreparationPreferencesRequestValidator()
    {
        RuleFor(request => request.ExamType)
            .Must(examType => ExamTypeKeys.All.Contains(examType, StringComparer.Ordinal))
            .WithMessage("Sınav türü TYT, AYT, KPSS veya LGS olmalıdır.");
        RuleFor(request => request.TargetNet)
            .InclusiveBetween(0, 1000)
            .When(request => request.TargetNet.HasValue);
        RuleFor(request => request.ExamDate)
            .Must(examDate => !examDate.HasValue || examDate.Value.Year is >= 2020 and <= 2100)
            .WithMessage("Sınav tarihi 2020 ile 2100 arasında olmalıdır.");
    }
}

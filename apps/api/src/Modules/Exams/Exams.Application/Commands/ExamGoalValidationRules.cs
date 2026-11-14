using FluentValidation;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Application.Commands;

internal static class ExamGoalValidationRules
{
    public static void Apply<T>(AbstractValidator<T> validator)
        where T : IExamGoalInput
    {
        validator.RuleFor(command => command.Period).IsInEnum();
        validator.RuleFor(command => command.Metric).IsInEnum();
        validator.RuleFor(command => command.Scope).IsInEnum();
        validator.RuleFor(command => command.TargetValue).GreaterThan(0).LessThanOrEqualTo(100_000);
        validator.RuleFor(command => command.TargetValue)
            .GreaterThanOrEqualTo(1)
            .When(command => command.Metric != ExamGoalMetric.Net);
        validator.RuleFor(command => command.Period)
            .Must(period => period != ExamGoalPeriod.Overall)
            .When(command => command.Metric != ExamGoalMetric.Net)
            .WithMessage("Dönemsiz hedef yalnız net hedefi için seçilebilir.");
        validator.RuleFor(command => command.SubjectId)
            .NotEmpty()
            .When(command => command.Scope is ExamGoalScope.Subject or ExamGoalScope.Topic);
        validator.RuleFor(command => command.TopicId)
            .NotEmpty()
            .When(command => command.Scope == ExamGoalScope.Topic);
    }
}

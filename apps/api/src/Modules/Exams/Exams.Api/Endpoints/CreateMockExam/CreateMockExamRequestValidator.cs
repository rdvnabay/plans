using FluentValidation;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Exams.Api.Endpoints.CreateMockExam;

public sealed class CreateMockExamRequestValidator : AbstractValidator<CreateMockExamRequest>
{
    public CreateMockExamRequestValidator(TimeProvider timeProvider)
    {
        RuleFor(request => request.ExamType)
            .IsInEnum();

        RuleFor(request => request.Scope)
            .IsInEnum();

        RuleFor(request => request.Title)
            .NotEmpty()
            .MaximumLength(160);

        RuleFor(request => request.TakenAt)
            .NotEmpty()
            .LessThanOrEqualTo(
                _ => timeProvider.GetUtcNow().UtcDateTime.AddDays(1));

        RuleFor(request => request.DurationMinutes)
            .InclusiveBetween(0, 1440);

        RuleFor(request => request.Notes)
            .MaximumLength(2000);

        RuleFor(request => request.StudyNotes)
            .MaximumLength(2000);

        RuleFor(request => request.ReviewTopics)
            .MaximumLength(2000);

        RuleFor(request => request.Results)
            .NotNull()
            .NotEmpty()
            .Must(results => results.Count <= 100)
            .WithMessage("Bir denemede en fazla 100 ders/konu sonucu kaydedilebilir.");

        RuleForEach(request => request.Results)
            .ChildRules(result =>
            {
                result.RuleFor(item => item.SubjectId)
                    .NotEmpty()
                    .MaximumLength(100);

                result.RuleFor(item => item.SubjectName)
                    .NotEmpty()
                    .MaximumLength(150);

                result.RuleFor(item => item.TopicId)
                    .MaximumLength(100);

                result.RuleFor(item => item.TopicName)
                    .MaximumLength(150);

                result.RuleFor(item => item.CorrectCount)
                    .GreaterThanOrEqualTo(0);

                result.RuleFor(item => item.IncorrectCount)
                    .GreaterThanOrEqualTo(0);

                result.RuleFor(item => item.EmptyCount)
                    .GreaterThanOrEqualTo(0);

                result.RuleFor(item => item.DurationMinutes)
                    .InclusiveBetween(0, 1440);

                result.RuleFor(item => item.Notes)
                    .MaximumLength(1000);
            });

        RuleFor(request => request)
            .Must(IsConsistent)
            .WithMessage("Ders/konu bazlı sonuçlar, denemenin kapsamıyla uyumlu olmalı.");
    }

    private static bool IsConsistent(CreateMockExamRequest request)
    {
        if (request.Results is null || request.Results.Count == 0)
        {
            return true;
        }

        if (request.Scope == MockExamScope.Subject)
        {
            return request.Results.Count == 1
                && request.Results.All(result =>
                    string.IsNullOrWhiteSpace(result.TopicId));
        }

        if (request.Scope == MockExamScope.Topic)
        {
            return request.Results.Count == 1
                && !string.IsNullOrWhiteSpace(request.Results[0].TopicId);
        }

        return request.Results.All(result =>
                string.IsNullOrWhiteSpace(result.TopicId))
            && request.Results.Select(result => result.SubjectId).Distinct().Count()
                == request.Results.Count;
    }
}
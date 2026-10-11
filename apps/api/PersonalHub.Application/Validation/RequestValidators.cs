using FluentValidation;
using PersonalHub.Application.DTOs;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Validation;

public sealed class CreateSportSessionRequestValidator : AbstractValidator<CreateSportSessionRequest>
{
    public CreateSportSessionRequestValidator()
    {
        RuleFor(request => request.Branch).NotEmpty().MaximumLength(100);
        RuleFor(request => request.DurationMinutes).InclusiveBetween(1, 1440);
        RuleFor(request => request.DistanceKm).GreaterThanOrEqualTo(0).When(request => request.DistanceKm.HasValue);
        RuleFor(request => request.CaloriesBurned).GreaterThanOrEqualTo(0).When(request => request.CaloriesBurned.HasValue);
        RuleFor(request => request.Notes).MaximumLength(2000);
    }
}

public sealed class UpdateSportSessionRequestValidator : AbstractValidator<UpdateSportSessionRequest>
{
    public UpdateSportSessionRequestValidator()
    {
        RuleFor(request => request.Branch).NotEmpty().MaximumLength(100);
        RuleFor(request => request.DurationMinutes).InclusiveBetween(1, 1440);
        RuleFor(request => request.DistanceKm).GreaterThanOrEqualTo(0).When(request => request.DistanceKm.HasValue);
        RuleFor(request => request.CaloriesBurned).GreaterThanOrEqualTo(0).When(request => request.CaloriesBurned.HasValue);
        RuleFor(request => request.Notes).MaximumLength(2000);
    }
}

public sealed class HuaweiSportImportRequestValidator : AbstractValidator<HuaweiSportImportRequest>
{
    public HuaweiSportImportRequestValidator()
    {
        RuleFor(request => request.Activities).NotNull().NotEmpty();
        RuleForEach(request => request.Activities).ChildRules(activity =>
        {
            activity.RuleFor(item => item.DurationMinutes).GreaterThan(0).When(item => item.DurationMinutes.HasValue);
            activity.RuleFor(item => item.DurationSeconds).GreaterThan(0).When(item => item.DurationSeconds.HasValue);
            activity.RuleFor(item => item.DistanceKm).GreaterThanOrEqualTo(0).When(item => item.DistanceKm.HasValue);
            activity.RuleFor(item => item.DistanceMeters).GreaterThanOrEqualTo(0).When(item => item.DistanceMeters.HasValue);
            activity.RuleFor(item => item.Calories).GreaterThanOrEqualTo(0).When(item => item.Calories.HasValue);
            activity.RuleFor(item => item.Note).MaximumLength(2000);
        });
    }
}

public sealed class CreateGoalRequestValidator : AbstractValidator<CreateGoalRequest>
{
    private static readonly string[] ModuleKeys = ["exam", "library", "sports", "islam", "language", "tech"];
    private static readonly string[] PeriodTypes = ["weekly", "monthly"];

    public CreateGoalRequestValidator()
    {
        RuleFor(request => request.ModuleKey).Must(value => ModuleKeys.Contains(value, StringComparer.OrdinalIgnoreCase));
        RuleFor(request => request.Title).NotEmpty().MaximumLength(200);
        RuleFor(request => request.PeriodType).Must(value => PeriodTypes.Contains(value, StringComparer.OrdinalIgnoreCase));
        RuleFor(request => request.TargetMinutes).InclusiveBetween(1, 100000);
    }
}

public sealed class UpdateGoalRequestValidator : AbstractValidator<UpdateGoalRequest>
{
    private static readonly string[] PeriodTypes = ["weekly", "monthly"];

    public UpdateGoalRequestValidator()
    {
        RuleFor(request => request.Title).NotEmpty().MaximumLength(200);
        RuleFor(request => request.PeriodType)
            .Must(value => PeriodTypes.Contains(value, StringComparer.OrdinalIgnoreCase));
        RuleFor(request => request.TargetMinutes).InclusiveBetween(1, 100000);
    }
}

public sealed class CreateBookRequestValidator : AbstractValidator<CreateBookRequest>
{
    public CreateBookRequestValidator()
    {
        RuleFor(request => request.Title).NotEmpty().MaximumLength(250);
        RuleFor(request => request.Author).NotEmpty().MaximumLength(150);
        RuleFor(request => request.Isbn).MaximumLength(20);
        RuleFor(request => request.Category).MaximumLength(100);
        RuleFor(request => request.TotalPages).InclusiveBetween(1, 100000);
        RuleFor(request => request.Status).IsInEnum();
    }
}

public sealed class UpdateBookRequestValidator : AbstractValidator<UpdateBookRequest>
{
    public UpdateBookRequestValidator()
    {
        RuleFor(request => request.Title).NotEmpty().MaximumLength(250);
        RuleFor(request => request.Author).NotEmpty().MaximumLength(150);
        RuleFor(request => request.Isbn).MaximumLength(20);
        RuleFor(request => request.Category).MaximumLength(100);
        RuleFor(request => request.TotalPages).InclusiveBetween(1, 100000);
        RuleFor(request => request.CurrentPage).InclusiveBetween(0, 100000)
            .LessThanOrEqualTo(request => request.TotalPages);
        RuleFor(request => request.Status).IsInEnum();
    }
}

public sealed class UpdateBookProgressRequestValidator : AbstractValidator<UpdateBookProgressRequest>
{
    public UpdateBookProgressRequestValidator()
    {
        RuleFor(request => request.NewCurrentPage).GreaterThanOrEqualTo(0);
        RuleFor(request => request.DurationMinutes).InclusiveBetween(1, 1440);
        RuleFor(request => request.Notes).MaximumLength(2000);
    }
}

public sealed class AddBookNoteRequestValidator : AbstractValidator<AddBookNoteRequest>
{
    public AddBookNoteRequestValidator()
    {
        RuleFor(request => request.Content).NotEmpty().MaximumLength(2000);
        RuleFor(request => request.PageNumber).GreaterThanOrEqualTo(0).When(request => request.PageNumber.HasValue);
    }
}

public sealed class CreateVocabularyCardRequestValidator : AbstractValidator<CreateVocabularyCardRequest>
{
    public CreateVocabularyCardRequestValidator()
    {
        RuleFor(request => request.LanguageCode).NotEmpty().MaximumLength(10);
        RuleFor(request => request.Word).NotEmpty().MaximumLength(200);
        RuleFor(request => request.Meaning).NotEmpty().MaximumLength(1000);
        RuleFor(request => request.ExampleSentence).MaximumLength(2000);
        RuleFor(request => request.Phonetic).MaximumLength(100);
    }
}

public sealed class UpdateVocabularyCardRequestValidator : AbstractValidator<UpdateVocabularyCardRequest>
{
    public UpdateVocabularyCardRequestValidator()
    {
        RuleFor(request => request.Word).NotEmpty().MaximumLength(200);
        RuleFor(request => request.Meaning).NotEmpty().MaximumLength(1000);
        RuleFor(request => request.ExampleSentence).MaximumLength(2000);
        RuleFor(request => request.Phonetic).MaximumLength(100);
    }
}

public sealed class ReviewCardRequestValidator : AbstractValidator<ReviewCardRequest>
{
    public ReviewCardRequestValidator() => RuleFor(request => request.Result).IsInEnum();
}

public sealed class RecordLanguageSessionRequestValidator : AbstractValidator<RecordLanguageSessionRequest>
{
    private static readonly string[] ActivityTypes = ["reading", "listening", "speaking", "flashcards"];

    public RecordLanguageSessionRequestValidator()
    {
        RuleFor(request => request.DurationMinutes).InclusiveBetween(1, 1440);
        RuleFor(request => request.ActivityType).Must(value => ActivityTypes.Contains(value, StringComparer.OrdinalIgnoreCase));
        RuleFor(request => request.Notes).MaximumLength(2000);
    }
}

public sealed class CreateIslamSessionRequestValidator : AbstractValidator<CreateIslamSessionRequest>
{
    public CreateIslamSessionRequestValidator()
    {
        RuleFor(request => request.TopicId).NotEmpty().MaximumLength(100);
        RuleFor(request => request.TopicTitle).NotEmpty().MaximumLength(200);
        RuleFor(request => request.DurationMinutes).InclusiveBetween(1, 1440);
        RuleFor(request => request.Notes).MaximumLength(2000);
        RuleFor(request => request.ReferenceSource).MaximumLength(500);
    }
}

public sealed class CreateIslamNoteRequestValidator : AbstractValidator<CreateIslamNoteRequest>
{
    public CreateIslamNoteRequestValidator()
    {
        RuleFor(request => request.TopicId).NotEmpty().MaximumLength(100);
        RuleFor(request => request.Title).NotEmpty().MaximumLength(200);
        RuleFor(request => request.Content).NotEmpty().MaximumLength(10000);
        RuleFor(request => request.ReferenceSource).MaximumLength(500);
    }
}

public sealed class CreateSubjectRequestValidator : AbstractValidator<CreateSubjectRequest>
{
    public CreateSubjectRequestValidator()
    {
        RuleFor(request => request.Name).NotEmpty().MaximumLength(100);
        RuleFor(request => request.Icon).MaximumLength(50);
    }
}

public sealed class UpdateSubjectRequestValidator : AbstractValidator<UpdateSubjectRequest>
{
    public UpdateSubjectRequestValidator()
    {
        RuleFor(request => request.Name).NotEmpty().MaximumLength(100);
        RuleFor(request => request.Icon).MaximumLength(50);
    }
}

public sealed class CreateTopicRequestValidator : AbstractValidator<CreateTopicRequest>
{
    public CreateTopicRequestValidator()
    {
        RuleFor(request => request.Name).NotEmpty().MaximumLength(200);
        RuleFor(request => request.Order).GreaterThanOrEqualTo(1);
    }
}

public sealed class CreateIslamTopicRequestValidator : AbstractValidator<CreateIslamTopicRequest>
{
    public CreateIslamTopicRequestValidator()
    {
        RuleFor(request => request.Title).NotEmpty().MaximumLength(200);
        RuleFor(request => request.Description).MaximumLength(1000);
        RuleFor(request => request.Order).GreaterThanOrEqualTo(1);
    }
}

public sealed class CreateTechTopicRequestValidator : AbstractValidator<CreateTechTopicRequest>
{
    public CreateTechTopicRequestValidator()
    {
        RuleFor(request => request.Title).NotEmpty().MaximumLength(200);
        RuleFor(request => request.Tag).MaximumLength(50);
        RuleFor(request => request.Order).GreaterThanOrEqualTo(1);
    }
}

public sealed class UpdateTopicStatusRequestValidator : AbstractValidator<UpdateTopicStatusRequest>
{
    public UpdateTopicStatusRequestValidator()
    {
        RuleFor(request => request.TopicId).NotEmpty().MaximumLength(100);
        RuleFor(request => request.Status).IsInEnum();
    }
}

public sealed class CreateTechResourceRequestValidator : AbstractValidator<CreateTechResourceRequest>
{
    public CreateTechResourceRequestValidator()
    {
        RuleFor(request => request.TopicId).NotEmpty().MaximumLength(100);
        RuleFor(request => request.Title).NotEmpty().MaximumLength(200);
        RuleFor(request => request.Url).NotEmpty().Must(BeAbsoluteHttpUrl)
            .WithMessage("HTTP veya HTTPS ile başlayan geçerli bir bağlantı girilmelidir.");
        RuleFor(request => request.Type).IsInEnum();
    }

    private static bool BeAbsoluteHttpUrl(string value) =>
        Uri.TryCreate(value, UriKind.Absolute, out var uri) &&
        (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
}

public sealed class CreatePortfolioProjectRequestValidator : AbstractValidator<CreatePortfolioProjectRequest>
{
    public CreatePortfolioProjectRequestValidator()
    {
        RuleFor(request => request.Title).NotEmpty().MaximumLength(200);
        RuleFor(request => request.Description).MaximumLength(4000);
        RuleFor(request => request.RepoUrl).NotEmpty().Must(BeAbsoluteHttpUrl)
            .WithMessage("HTTP veya HTTPS ile başlayan geçerli bir depo bağlantısı girilmelidir.");
        RuleFor(request => request.LiveUrl).Must(BeAbsoluteHttpUrl)
            .When(request => !string.IsNullOrWhiteSpace(request.LiveUrl))
            .WithMessage("HTTP veya HTTPS ile başlayan geçerli bir canlı bağlantısı girilmelidir.");
        RuleFor(request => request.TechStack)
            .Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(stack => stack.Count <= 20);
        RuleForEach(request => request.TechStack).NotEmpty().MaximumLength(50);
    }

    private static bool BeAbsoluteHttpUrl(string? value) =>
        Uri.TryCreate(value, UriKind.Absolute, out var uri) &&
        (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
}

public sealed class RecordTechSessionRequestValidator : AbstractValidator<RecordTechSessionRequest>
{
    public RecordTechSessionRequestValidator()
    {
        RuleFor(request => request.TopicId).NotEmpty().MaximumLength(100);
        RuleFor(request => request.TopicTitle).NotEmpty().MaximumLength(200);
        RuleFor(request => request.DurationMinutes).InclusiveBetween(1, 1440);
        RuleFor(request => request.Notes).MaximumLength(2000);
    }
}
 

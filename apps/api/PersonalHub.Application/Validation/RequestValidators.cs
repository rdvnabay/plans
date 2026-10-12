using FluentValidation;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Modules.Exams.Contracts;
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

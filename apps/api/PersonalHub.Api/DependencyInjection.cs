using Microsoft.Extensions.DependencyInjection;
using FluentValidation;
using PersonalHub.Application.Validation;
using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Dashboard.Queries.GetDashboardSummary;
using PersonalHub.Application.Modules.Books.Commands.AddBookNote;
using PersonalHub.Application.Modules.Books.Commands.CreateBook;
using PersonalHub.Application.Modules.Books.Commands.DeleteBook;
using PersonalHub.Application.Modules.Books.Commands.RecordReadingSession;
using PersonalHub.Application.Modules.Books.Commands.UpdateBook;
using PersonalHub.Application.Modules.Books.Queries.GetBookById;
using PersonalHub.Application.Modules.Books.Queries.GetLibrarySummary;
using PersonalHub.Application.Modules.Export.Queries.ExportAsCsv;
using PersonalHub.Application.Modules.Export.Queries.GetExportData;
using PersonalHub.Application.Modules.Goals.Commands.CreateGoal;
using PersonalHub.Application.Modules.Goals.Commands.DeleteGoal;
using PersonalHub.Application.Modules.Goals.Commands.UpdateGoal;
using PersonalHub.Application.Modules.Goals.Queries.GetGoal;
using PersonalHub.Application.Modules.Goals.Queries.GetGoals;
using PersonalHub.Application.Modules.Sports.Commands.DeleteSportSession;
using PersonalHub.Application.Modules.Sports.Commands.ImportHuaweiActivities;
using PersonalHub.Application.Modules.Sports.Commands.RecordSportSession;
using PersonalHub.Application.Modules.Sports.Commands.UpdateSportSession;
using PersonalHub.Application.Modules.Sports.Queries.GetSportsAnalytics;
using PersonalHub.Application.Modules.Sports.Queries.GetSportsCalendar;
using PersonalHub.Application.Modules.Sports.Queries.GetSportsSummary;
using PersonalHub.Application.Modules.Islam.Queries.GetPrayerTracking;
using PersonalHub.Application.Modules.Islam.Commands.UpsertPrayerTracking;
using PersonalHub.Application.Modules.Budget.DeleteEntry;
using PersonalHub.Application.Modules.Budget.GetEntries;
using PersonalHub.Application.Modules.Budget.CreateEntry;
using PersonalHub.Application.Modules.Budget.UpdateEntry;
using PersonalHub.Application.Modules.Language.CreateCard;
using PersonalHub.Application.Modules.Language.DeleteCard;
using PersonalHub.Application.Modules.Language.GetCards;
using PersonalHub.Application.Modules.Language.GetProfiles;
using PersonalHub.Application.Modules.Language.RecordSession;
using PersonalHub.Application.Modules.Language.ReviewCard;
using PersonalHub.Application.Modules.Language.UpdateCard;
using PersonalHub.Application.Modules.StudySessions.Commands.DeleteStudySession;
using PersonalHub.Application.Modules.StudySessions.Commands.UpdateExamStudySession;
using PersonalHub.Application.Services;

namespace PersonalHub.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddPersonalHubApplication(this IServiceCollection services)
    {
        services.AddValidatorsFromAssemblyContaining<CreateStudySessionRequestValidator>();
        services.AddExceptionHandler<GlobalExceptionHandler>();
        services.AddScoped<FluentValidationFilter>();
        services.AddScoped<IExamService, ExamService>();
        services.AddScoped<GetLibrarySummaryQueryHandler>();
        services.AddScoped<GetBookByIdQueryHandler>();
        services.AddScoped<CreateBookCommandHandler>();
        services.AddScoped<RecordReadingSessionCommandHandler>();
        services.AddScoped<UpdateBookCommandHandler>();
        services.AddScoped<DeleteBookCommandHandler>();
        services.AddScoped<AddBookNoteCommandHandler>();
        services.AddScoped<GetLanguageProfilesQueryHandler>();
        services.AddScoped<GetVocabularyCardsQueryHandler>();
        services.AddScoped<CreateVocabularyCardCommandHandler>();
        services.AddScoped<UpdateVocabularyCardCommandHandler>();
        services.AddScoped<DeleteVocabularyCardCommandHandler>();
        services.AddScoped<ReviewVocabularyCardCommandHandler>();
        services.AddScoped<RecordLanguageSessionCommandHandler>();
        services.AddScoped<GetSportsSummaryQueryHandler>();
        services.AddScoped<GetSportsAnalyticsQueryHandler>();
        services.AddScoped<GetSportsCalendarQueryHandler>();
        services.AddScoped<RecordSportSessionCommandHandler>();
        services.AddScoped<UpdateSportSessionCommandHandler>();
        services.AddScoped<DeleteSportSessionCommandHandler>();
        services.AddScoped<ImportHuaweiActivitiesCommandHandler>();
        services.AddScoped<GetPrayerTrackingQueryHandler>();
        services.AddScoped<UpsertPrayerTrackingCommandHandler>();
        services.AddScoped<UpdateExamStudySessionCommandHandler>();
        services.AddScoped<DeleteStudySessionCommandHandler>();
        services.AddScoped<IIslamService, IslamService>();
        services.AddScoped<ITechService, TechService>();
        services.AddScoped<GetDashboardSummaryQueryHandler>();
        services.AddScoped<GetGoalsQueryHandler>();
        services.AddScoped<GetGoalQueryHandler>();
        services.AddScoped<CreateGoalCommandHandler>();
        services.AddScoped<UpdateGoalCommandHandler>();
        services.AddScoped<DeleteGoalCommandHandler>();
        services.AddScoped<GetBudgetEntriesQueryHandler>();
        services.AddScoped<CreateBudgetEntryCommandHandler>();
        services.AddScoped<UpdateBudgetEntryCommandHandler>();
        services.AddScoped<DeleteBudgetEntryCommandHandler>();
        services.AddScoped<GetExportDataQueryHandler>();
        services.AddScoped<ExportAsCsvQueryHandler>();

        return services;
    }
}

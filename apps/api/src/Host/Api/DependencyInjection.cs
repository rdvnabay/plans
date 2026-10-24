using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Api.Filters;
using PersonalHub.Application.Modules.Books.Commands.AddBookNote;
using PersonalHub.Application.Modules.Books.Commands.CreateBook;
using PersonalHub.Application.Modules.Books.Commands.DeleteBook;
using PersonalHub.Application.Modules.Books.Commands.DeleteReadingSession;
using PersonalHub.Application.Modules.Books.Commands.RecordReadingSession;
using PersonalHub.Application.Modules.Books.Commands.StartNewReadingCycle;
using PersonalHub.Application.Modules.Books.Commands.UpdateBook;
using PersonalHub.Application.Modules.Books.Queries.GetBookById;
using PersonalHub.Application.Modules.Books.Queries.GetLibrarySummary;
using PersonalHub.Application.Modules.DailyTimeline;
using PersonalHub.Application.Modules.DailyTimeline.Commands.SaveDailyTimelineActivity;
using PersonalHub.Application.Modules.DailyTimeline.Commands.SaveDailyTimelineDay;
using PersonalHub.Application.Modules.DailyTimeline.Queries.GetDailyTimelineDay;
using PersonalHub.Application.Modules.Dashboard.Queries.GetDashboardSummary;
using PersonalHub.Application.Modules.Exams.Commands.AddSubject;
using PersonalHub.Application.Modules.Exams.Commands.AddTopic;
using PersonalHub.Application.Modules.Exams.Commands.CreateMockExam;
using PersonalHub.Application.Modules.Exams.Commands.DeleteSubject;
using PersonalHub.Application.Modules.Exams.Commands.DeleteTopic;
using PersonalHub.Application.Modules.Exams.Commands.UpdateSubject;
using PersonalHub.Application.Modules.Exams.Commands.UpdateTopic;
using PersonalHub.Application.Modules.Exams.Queries.GetAnalytics;
using PersonalHub.Application.Modules.Exams.Queries.GetCurriculum;
using PersonalHub.Application.Modules.Exams.Queries.GetMockExams;
using PersonalHub.Application.Modules.Exams.Queries.GetSummary;
using PersonalHub.Application.Modules.Export.Queries.ExportAsCsv;
using PersonalHub.Application.Modules.Export.Queries.GetExportData;
using PersonalHub.Application.Modules.Goals.Commands.CreateGoal;
using PersonalHub.Application.Modules.Goals.Commands.DeleteGoal;
using PersonalHub.Application.Modules.Goals.Commands.UpdateGoal;
using PersonalHub.Application.Modules.Goals.Internal;
using PersonalHub.Application.Modules.Goals.Queries.GetGoal;
using PersonalHub.Application.Modules.Goals.Queries.GetGoals;
using PersonalHub.Application.Modules.Health.Commands.DeleteDailySteps;
using PersonalHub.Application.Modules.Health.Commands.DeleteWeight;
using PersonalHub.Application.Modules.Health.Commands.RecordDailySteps;
using PersonalHub.Application.Modules.Health.Commands.RecordWeight;
using PersonalHub.Application.Modules.Health.Commands.UpdateStepGoal;
using PersonalHub.Application.Modules.Health.Queries.GetHealthSummary;
using PersonalHub.Application.Modules.Islam.Commands.AddIslamNote;
using PersonalHub.Application.Modules.Islam.Commands.AddIslamTopic;
using PersonalHub.Application.Modules.Islam.Commands.DeleteIslamNote;
using PersonalHub.Application.Modules.Islam.Commands.DeleteIslamTopic;
using PersonalHub.Application.Modules.Islam.Commands.DeleteQuranReadingProgress;
using PersonalHub.Application.Modules.Islam.Commands.RecordIslamSession;
using PersonalHub.Application.Modules.Islam.Commands.RecordQuranReadingProgress;
using PersonalHub.Application.Modules.Islam.Commands.UpdateIslamTopic;
using PersonalHub.Application.Modules.Islam.Commands.UpsertPrayerTracking;
using PersonalHub.Application.Modules.Islam.Queries.GetIslamSummary;
using PersonalHub.Application.Modules.Islam.Queries.GetPrayerTracking;
using PersonalHub.Application.Modules.Islam.Queries.GetQuranReading;
using PersonalHub.Application.Modules.Islam.Queries.GetQuranReadingProgress;
using PersonalHub.Application.Modules.Islam.Queries.GetQuranReadingStart;
using PersonalHub.Application.Modules.Islam.Queries.GetTopicNotes;
using PersonalHub.Application.Modules.Language.Commands.CreateCard;
using PersonalHub.Application.Modules.Language.Commands.CreateProfile;
using PersonalHub.Application.Modules.Language.Commands.DeleteCard;
using PersonalHub.Application.Modules.Language.Commands.DeleteProfile;
using PersonalHub.Application.Modules.Language.Commands.RecordSession;
using PersonalHub.Application.Modules.Language.Commands.ReviewCard;
using PersonalHub.Application.Modules.Language.Commands.UpdateCard;
using PersonalHub.Application.Modules.Language.Commands.UpdateProfile;
using PersonalHub.Application.Modules.Language.Queries.GetCards;
using PersonalHub.Application.Modules.Language.Queries.GetProfiles;
using PersonalHub.Application.Modules.StudySessions.Commands.AdjustStudySession;
using PersonalHub.Application.Modules.StudySessions.Commands.CreateStudySession;
using PersonalHub.Application.Modules.StudySessions.Commands.DeleteStudySession;
using PersonalHub.Application.Modules.StudySessions.Commands.UpdateExamStudySession;
using PersonalHub.Application.Modules.StudySessions.Contracts;
using PersonalHub.Application.Modules.StudySessions.Queries.GetStudySessions;
using PersonalHub.Application.Modules.Tech.Commands.AddTechProject;
using PersonalHub.Application.Modules.Tech.Commands.AddTechResource;
using PersonalHub.Application.Modules.Tech.Commands.AddTechTopic;
using PersonalHub.Application.Modules.Tech.Commands.DeleteTechProject;
using PersonalHub.Application.Modules.Tech.Commands.DeleteTechTopic;
using PersonalHub.Application.Modules.Tech.Commands.RecordTechSession;
using PersonalHub.Application.Modules.Tech.Commands.ToggleTechResource;
using PersonalHub.Application.Modules.Tech.Commands.UpdateTechTopic;
using PersonalHub.Application.Modules.Tech.Commands.UpdateTechTopicStatus;
using PersonalHub.Application.Modules.Tech.Queries.GetTechRoadmapSummary;
using PersonalHub.Application.Modules.UserModules.Commands.UpdateUserModules;
using PersonalHub.Application.Modules.UserModules.Queries.GetUserModules;
using PersonalHub.Application.Modules.UserPreferences.Commands.UpdateExamPreparation;
using PersonalHub.Application.Modules.UserPreferences.Commands.UpdateTimeZone;
using PersonalHub.Application.Modules.UserPreferences.Queries.GetExamPreparation;
using PersonalHub.Application.Modules.UserPreferences.Queries.GetTimeZone;
using PersonalHub.Application.Time;
using PersonalHub.Modules.Budget.Api;
using PersonalHub.Modules.Budget.Infrastructure;
using PersonalHub.Modules.RecurringPlans.Api;
using PersonalHub.Modules.Sports.Api;

namespace PersonalHub.Api;

public static class DependencyInjection
{
    public static IMvcBuilder AddBudgetModule(this IMvcBuilder mvcBuilder, IConfiguration configuration)
    {
        mvcBuilder.AddBudgetModuleApi();
        mvcBuilder.Services.AddBudgetModuleInfrastructure(configuration);
        return mvcBuilder;
    }

    public static IMvcBuilder AddRecurringPlansModule(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddRecurringPlansModuleApi();
        return mvcBuilder;
    }

    public static IMvcBuilder AddSportsModule(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddSportsModuleApi();
        return mvcBuilder;
    }

    public static IServiceCollection AddPersonalHubApplication(this IServiceCollection services)
    {
        services.AddValidatorsFromAssemblyContaining<CreateStudySessionRequestValidator>();
        services.AddScoped<FluentValidationFilter>();
        services.AddScoped<GetExamCurriculumQueryHandler>();
        services.AddScoped<GetMockExamsQueryHandler>();
        services.AddScoped<GetExamSummaryQueryHandler>();
        services.AddScoped<GetExamAnalyticsQueryHandler>();
        services.AddScoped<CreateMockExamCommandHandler>();
        services.AddScoped<AddExamSubjectCommandHandler>();
        services.AddScoped<UpdateExamSubjectCommandHandler>();
        services.AddScoped<DeleteExamSubjectCommandHandler>();
        services.AddScoped<AddExamTopicCommandHandler>();
        services.AddScoped<UpdateExamTopicCommandHandler>();
        services.AddScoped<DeleteExamTopicCommandHandler>();
        services.AddScoped<GetLibrarySummaryQueryHandler>();
        services.AddScoped<GetBookByIdQueryHandler>();
        services.AddScoped<CreateBookCommandHandler>();
        services.AddScoped<RecordReadingSessionCommandHandler>();
        services.AddScoped<StartNewReadingCycleCommandHandler>();
        services.AddScoped<UpdateBookCommandHandler>();
        services.AddScoped<DeleteBookCommandHandler>();
        services.AddScoped<DeleteReadingSessionCommandHandler>();
        services.AddScoped<AddBookNoteCommandHandler>();
        services.AddScoped<GetLanguageProfilesQueryHandler>();
        services.AddScoped<CreateLanguageProfileCommandHandler>();
        services.AddScoped<UpdateLanguageProfileCommandHandler>();
        services.AddScoped<DeleteLanguageProfileCommandHandler>();
        services.AddScoped<GetVocabularyCardsQueryHandler>();
        services.AddScoped<CreateVocabularyCardCommandHandler>();
        services.AddScoped<UpdateVocabularyCardCommandHandler>();
        services.AddScoped<DeleteVocabularyCardCommandHandler>();
        services.AddScoped<ReviewVocabularyCardCommandHandler>();
        services.AddScoped<RecordLanguageSessionCommandHandler>();
        services.AddScoped<GetPrayerTrackingQueryHandler>();
        services.AddScoped<UpsertPrayerTrackingCommandHandler>();
        services.AddScoped<GetQuranReadingQueryHandler>();
        services.AddScoped<GetQuranReadingProgressQueryHandler>();
        services.AddScoped<GetQuranReadingStartQueryHandler>();
        services.AddScoped<RecordQuranReadingProgressCommandHandler>();
        services.AddScoped<DeleteQuranReadingProgressCommandHandler>();
        services.AddScoped<UpdateExamStudySessionCommandHandler>();
        services.AddScoped<AdjustStudySessionCommandHandler>();
        services.AddScoped<DeleteStudySessionCommandHandler>();
        services.AddScoped<CreateStudySessionCommandHandler>();
        services.AddScoped<GetStudySessionsQueryHandler>();
        services.AddScoped<GetIslamSummaryQueryHandler>();
        services.AddScoped<GetTopicNotesQueryHandler>();
        services.AddScoped<AddIslamNoteCommandHandler>();
        services.AddScoped<DeleteIslamNoteCommandHandler>();
        services.AddScoped<RecordIslamSessionCommandHandler>();
        services.AddScoped<AddIslamTopicCommandHandler>();
        services.AddScoped<UpdateIslamTopicCommandHandler>();
        services.AddScoped<DeleteIslamTopicCommandHandler>();
        services.AddScoped<GetTechRoadmapSummaryQueryHandler>();
        services.AddScoped<UpdateTechTopicStatusCommandHandler>();
        services.AddScoped<AddTechResourceCommandHandler>();
        services.AddScoped<ToggleTechResourceCommandHandler>();
        services.AddScoped<AddTechProjectCommandHandler>();
        services.AddScoped<DeleteTechProjectCommandHandler>();
        services.AddScoped<AddTechTopicCommandHandler>();
        services.AddScoped<UpdateTechTopicCommandHandler>();
        services.AddScoped<DeleteTechTopicCommandHandler>();
        services.AddScoped<RecordTechSessionCommandHandler>();
        services.AddScoped<GetUserTimeZoneQueryHandler>();
        services.AddScoped<GetExamPreparationPreferencesQueryHandler>();
        services.AddScoped<UpdateExamPreparationPreferencesCommandHandler>();
        services.AddScoped<UpdateUserTimeZoneCommandHandler>();
        services.AddScoped<GetUserModulesQueryHandler>();
        services.AddScoped<UpdateUserModulesCommandHandler>();
        services.AddScoped<GetDailyTimelineDayQueryHandler>();
        services.AddScoped<SaveDailyTimelineDayCommandHandler>();
        services.AddScoped<DailyTimelineActivityCommandHandler>();
        services.AddDailyTimelineModule();
        services.AddScoped<UserClock>();
        services.AddScoped<GetDashboardSummaryQueryHandler>();
        services.AddScoped<GoalProgressSourceReader>();
        services.AddScoped<GetGoalsQueryHandler>();
        services.AddScoped<GetGoalQueryHandler>();
        services.AddScoped<CreateGoalCommandHandler>();
        services.AddScoped<UpdateGoalCommandHandler>();
        services.AddScoped<DeleteGoalCommandHandler>();
        services.AddScoped<GetHealthSummaryQueryHandler>();
        services.AddScoped<UpdateStepGoalCommandHandler>();
        services.AddScoped<RecordDailyStepsCommandHandler>();
        services.AddScoped<RecordWeightCommandHandler>();
        services.AddScoped<DeleteWeightCommandHandler>();
        services.AddScoped<DeleteDailyStepsCommandHandler>();
        services.AddScoped<GetExportDataQueryHandler>();
        services.AddScoped<ExportAsCsvQueryHandler>();

        return services;
    }
}

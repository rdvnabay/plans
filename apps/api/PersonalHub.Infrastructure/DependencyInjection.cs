using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.DailyTimeline.Abstractions;
using PersonalHub.Application.Modules.Goals.Abstractions;
using PersonalHub.Application.Modules.UserPreferences.Abstractions;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Infrastructure.Data.Interceptors;
using PersonalHub.Infrastructure.RecurringPlans;
using PersonalHub.Infrastructure.Repositories;
using PersonalHub.Infrastructure.Repositories.Activity;
using PersonalHub.Infrastructure.Repositories.Books;
using PersonalHub.Infrastructure.Repositories.Exams;
using PersonalHub.Infrastructure.Repositories.Goals;
using PersonalHub.Infrastructure.Repositories.Health;
using PersonalHub.Infrastructure.Repositories.Islam;
using PersonalHub.Infrastructure.Repositories.Language;
using PersonalHub.Infrastructure.Repositories.RecurringPlans;
using PersonalHub.Infrastructure.Repositories.Sports;
using PersonalHub.Infrastructure.Repositories.StudySessions;
using PersonalHub.Infrastructure.Repositories.Tech;
using PersonalHub.Infrastructure.Repositories.UserPreferences;
using PersonalHub.Infrastructure.Repositories.Users;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Health.Application.Abstractions;
using PersonalHub.Modules.Health.Contracts;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Contracts;
using PersonalHub.Modules.StudySessions.Application.Abstractions;
using PersonalHub.Modules.Tech.Application.Abstractions;
using PersonalHub.Modules.Users.Application.Abstractions;

namespace PersonalHub.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddPersonalHubInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString(PersonalHubDbContext.ConnectionStringName)
            ?? throw new InvalidOperationException($"Connection string '{PersonalHubDbContext.ConnectionStringName}' is not configured.");

        services.AddDbContext<PersonalHubDbContext>(options => options
            .UseSqlServer(connectionString)
            .AddInterceptors(new UniqueConstraintViolationInterceptor()));
        services.AddScoped<IUnitOfWork, EfUnitOfWork>();
        services.AddScoped<ITransactionRunner, EfTransactionRunner>();
        services.AddScoped<IUserTimeZoneProvider, SqlUserTimeZoneProvider>();
        services.AddScoped<IUserPreferencesRepository, SqlUserPreferencesRepository>();
        services.AddScoped<IModulePreferencesRepository, SqlModulePreferencesRepository>();

        services.AddScoped<SqlStudySessionRepository>();
        services.AddScoped<IStudySessionRepository>(provider => provider.GetRequiredService<SqlStudySessionRepository>());
        services.AddScoped<IStudySessionStore>(provider => provider.GetRequiredService<SqlStudySessionRepository>());
        services.AddScoped<IStudySessionTimeZoneProvider, StudySessionTimeZoneProvider>();
        services.AddScoped<IExamRepository, SqlExamRepository>();
        services.AddScoped<IExamStudySessionReader, ExamStudySessionReader>();
        services.AddScoped<IExamTimeZoneProvider, ExamTimeZoneProvider>();

        services.AddScoped<IBookRepository, SqlBookRepository>();
        services.AddScoped<IBooksActivityRepository, SqlBooksActivityRepository>();
        services.AddScoped<ILanguageRepository, SqlLanguageRepository>();
        services.AddScoped<ILanguagesActivityRepository, SqlLanguagesActivityApi>();
        services.AddScoped<ISportRepository, SqlSportRepository>();
        services.AddScoped<ISportsGoalProgressApi, SqlSportsGoalProgressApi>();
        services.AddScoped<ISportsActivityApi, SqlSportsActivityApi>();
        services.AddScoped<ISportsTimeZoneApi, SqlSportsTimeZoneApi>();
        services.AddScoped<ISportsPreferencesRepository, SqlSportsPreferencesRepository>();
        services.AddScoped<IIslamRepository, SqlIslamRepository>();
        services.AddScoped<IIslamActivityRepository, SqlIslamActivityApi>();
        services.AddScoped<IPrayerTrackingRepository, SqlPrayerTrackingRepository>();
        services.AddScoped<IQuranReadingProgressRepository, SqlQuranReadingProgressRepository>();
        services.AddScoped<ITechRepository, SqlTechRepository>();
        services.AddScoped<ITechActivityRepository, SqlTechActivityApi>();
        services.AddScoped<IDailyTimelineRepository, SqlDailyTimelineRepository>();
        services.AddScoped<IRecurringPlanRepository, SqlRecurringPlanRepository>();
        services.AddScoped<IRecurringPlanClock, RecurringPlanClockAdapter>();
        services.AddScoped<IGoalRepository, SqlGoalRepository>();
        services.AddScoped<IHealthRepository, SqlHealthRepository>();
        services.AddScoped<IHealthSummaryReader, SqlHealthSummaryReader>();
        services.AddScoped<IHealthTimeZoneApi, SqlHealthTimeZoneApi>();

        return services;
    }
}

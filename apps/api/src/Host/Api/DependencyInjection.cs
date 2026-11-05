using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Api.Features.Dashboard.Queries.GetDashboardSummary;
using PersonalHub.Api.Features.Export.Queries.ExportAsCsv;
using PersonalHub.Api.Features.Export.Queries.GetExportData;
using PersonalHub.Api.Filters;
using PersonalHub.Infrastructure.Time;
using PersonalHub.Modules.Books.Api;
using PersonalHub.Modules.Books.Infrastructure;
using PersonalHub.Modules.Budget.Api;
using PersonalHub.Modules.Budget.Infrastructure;
using PersonalHub.Modules.DailyTimeline.Api;
using PersonalHub.Modules.DailyTimeline.Infrastructure;
using PersonalHub.Modules.Exams.Api;
using PersonalHub.Modules.Exams.Infrastructure;
using PersonalHub.Modules.Goals.Api;
using PersonalHub.Modules.Goals.Infrastructure;
using PersonalHub.Modules.Health.Api;
using PersonalHub.Modules.Health.Infrastructure;
using PersonalHub.Modules.Islam.Api;
using PersonalHub.Modules.Islam.Infrastructure;
using PersonalHub.Modules.Languages.Api;
using PersonalHub.Modules.Languages.Infrastructure;
using PersonalHub.Modules.RecurringPlans.Api;
using PersonalHub.Modules.RecurringPlans.Infrastructure;
using PersonalHub.Modules.Sports.Api;
using PersonalHub.Modules.Sports.Infrastructure;
using PersonalHub.Modules.StudySessions.Api;
using PersonalHub.Modules.StudySessions.Infrastructure;
using PersonalHub.Modules.Tech.Api;
using PersonalHub.Modules.Tech.Infrastructure;

namespace PersonalHub.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddBudgetModule(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddBudgetModuleApi();
        services.AddBudgetModuleInfrastructure(configuration);
        return services;
    }

    public static IServiceCollection AddRecurringPlansModule(this IServiceCollection services)
    {
        services.AddRecurringPlansModuleApi();
        services.AddRecurringPlansModuleInfrastructure();
        return services;
    }

    public static IServiceCollection AddDailyTimelineModule(this IServiceCollection services)
    {
        services.AddDailyTimelineModuleApi();
        services.AddDailyTimelineModuleInfrastructure();
        return services;
    }

    public static IServiceCollection AddGoalsModule(this IServiceCollection services)
    {
        services.AddGoalsModuleApi();
        services.AddGoalsModuleInfrastructure();
        return services;
    }

    public static IServiceCollection AddExamsModule(this IServiceCollection services)
    {
        services.AddExamsModuleApi();
        services.AddExamsModuleInfrastructure();
        return services;
    }

    public static IServiceCollection AddSportsModule(this IServiceCollection services)
    {
        services.AddSportsModuleApi();
        services.AddSportsModuleInfrastructure();
        return services;
    }

    public static IServiceCollection AddBooksModule(this IServiceCollection services, IConfiguration? configuration = null)
    {
        services.AddBooksModuleApi();
        services.AddBooksModuleInfrastructure(configuration);
        return services;
    }

    public static IServiceCollection AddIslamModule(this IServiceCollection services)
    {
        services.AddIslamModuleApi();
        services.AddIslamModuleInfrastructure();
        return services;
    }

    public static IServiceCollection AddLanguagesModule(this IServiceCollection services)
    {
        services.AddLanguagesModuleApi();
        services.AddLanguagesModuleInfrastructure();
        return services;
    }

    public static IServiceCollection AddTechModule(this IServiceCollection services)
    {
        services.AddTechModuleApi();
        services.AddTechModuleInfrastructure();
        return services;
    }

    public static IServiceCollection AddHealthModule(this IServiceCollection services)
    {
        services.AddHealthModuleApi();
        services.AddHealthModuleInfrastructure();
        return services;
    }

    public static IServiceCollection AddStudySessionsModule(this IServiceCollection services)
    {
        services.AddStudySessionsModuleApi();
        services.AddStudySessionsModuleInfrastructure();
        return services;
    }

    public static IServiceCollection AddPersonalHubApplication(this IServiceCollection services)
    {
        services.AddScoped<FluentValidationFilter>();
        services.AddScoped<UserClock>();
        services.AddScoped<GetDashboardSummaryQueryHandler>();
        services.AddScoped<GetExportDataQueryHandler>();
        services.AddScoped<ExportAsCsvQueryHandler>();
        return services;
    }
}

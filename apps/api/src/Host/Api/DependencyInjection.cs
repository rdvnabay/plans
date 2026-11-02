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
using PersonalHub.Modules.Users.Api;
using PersonalHub.Modules.Users.Infrastructure;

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
        mvcBuilder.Services.AddRecurringPlansModuleInfrastructure();
        return mvcBuilder;
    }

    public static IMvcBuilder AddDailyTimelineModule(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddDailyTimelineModuleApi();
        mvcBuilder.Services.AddDailyTimelineModuleInfrastructure();
        return mvcBuilder;
    }

    public static IMvcBuilder AddGoalsModule(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddGoalsModuleApi();
        mvcBuilder.Services.AddGoalsModuleInfrastructure();
        return mvcBuilder;
    }

    public static IMvcBuilder AddExamsModule(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddExamsModuleApi();
        mvcBuilder.Services.AddExamsModuleInfrastructure();
        return mvcBuilder;
    }

    public static IMvcBuilder AddSportsModule(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddSportsModuleApi();
        mvcBuilder.Services.AddSportsModuleInfrastructure();
        return mvcBuilder;
    }

    public static IMvcBuilder AddBooksModule(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddBooksModuleApi();
        mvcBuilder.Services.AddBooksModuleInfrastructure();
        return mvcBuilder;
    }

    public static IMvcBuilder AddIslamModule(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddIslamModuleApi();
        mvcBuilder.Services.AddIslamModuleInfrastructure();
        return mvcBuilder;
    }

    public static IMvcBuilder AddLanguagesModule(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddLanguagesModuleApi();
        mvcBuilder.Services.AddLanguagesModuleInfrastructure();
        return mvcBuilder;
    }

    public static IMvcBuilder AddTechModule(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddTechModuleApi();
        mvcBuilder.Services.AddTechModuleInfrastructure();
        return mvcBuilder;
    }

    public static IMvcBuilder AddHealthModule(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddHealthModuleApi();
        mvcBuilder.Services.AddHealthModuleInfrastructure();
        return mvcBuilder;
    }

    public static IMvcBuilder AddStudySessionsModule(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddStudySessionsModuleApi();
        mvcBuilder.Services.AddStudySessionsModuleInfrastructure();
        return mvcBuilder;
    }

    public static IMvcBuilder AddUsersModule(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddUsersModuleApi();
        mvcBuilder.Services.AddUsersModuleInfrastructure();
        return mvcBuilder;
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

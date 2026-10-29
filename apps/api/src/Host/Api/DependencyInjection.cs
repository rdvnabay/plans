using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Api.Filters;
using PersonalHub.Application.Modules.Dashboard.Queries.GetDashboardSummary;
using PersonalHub.Application.Modules.Export.Queries.ExportAsCsv;
using PersonalHub.Application.Modules.Export.Queries.GetExportData;
using PersonalHub.Infrastructure.Time;
using PersonalHub.Modules.Budget.Api;
using PersonalHub.Modules.Budget.Infrastructure;
using PersonalHub.Modules.DailyTimeline.Api;
using PersonalHub.Modules.Goals.Api;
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

    public static IMvcBuilder AddDailyTimelineModule(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddDailyTimelineModuleApi();
        return mvcBuilder;
    }

    public static IMvcBuilder AddGoalsModule(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddGoalsModuleApi();
        return mvcBuilder;
    }

    public static IMvcBuilder AddSportsModule(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddSportsModuleApi();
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

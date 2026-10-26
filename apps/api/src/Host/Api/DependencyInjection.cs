using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Api.Filters;
using PersonalHub.Application.Modules.DailyTimeline;
using PersonalHub.Application.Modules.DailyTimeline.Commands.SaveDailyTimelineActivity;
using PersonalHub.Application.Modules.DailyTimeline.Commands.SaveDailyTimelineDay;
using PersonalHub.Application.Modules.DailyTimeline.Queries.GetDailyTimelineDay;
using PersonalHub.Application.Modules.Dashboard.Queries.GetDashboardSummary;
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











        services.AddScoped<UpdateExamStudySessionCommandHandler>();
        services.AddScoped<AdjustStudySessionCommandHandler>();
        services.AddScoped<DeleteStudySessionCommandHandler>();
        services.AddScoped<CreateStudySessionCommandHandler>();
        services.AddScoped<GetStudySessionsQueryHandler>();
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

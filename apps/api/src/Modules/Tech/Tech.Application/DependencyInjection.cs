using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Tech.Application.Commands.AddTechProject;
using PersonalHub.Modules.Tech.Application.Commands.AddTechResource;
using PersonalHub.Modules.Tech.Application.Commands.AddTechTopic;
using PersonalHub.Modules.Tech.Application.Commands.DeleteTechProject;
using PersonalHub.Modules.Tech.Application.Commands.DeleteTechTopic;
using PersonalHub.Modules.Tech.Application.Commands.RecordTechSession;
using PersonalHub.Modules.Tech.Application.Commands.ToggleTechResource;
using PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopic;
using PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopicStatus;
using PersonalHub.Modules.Tech.Application.Queries.GetTechRoadmapSummary;

namespace PersonalHub.Modules.Tech.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddTechApplication(this IServiceCollection services)
    {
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
        return services;
    }
}

using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Application.Commands.AddTechProject;
using PersonalHub.Modules.Tech.Application.Commands.AddTechResource;
using PersonalHub.Modules.Tech.Application.Commands.AddTechTopic;
using PersonalHub.Modules.Tech.Application.Commands.DeleteTechProject;
using PersonalHub.Modules.Tech.Application.Commands.DeleteTechTopic;
using PersonalHub.Modules.Tech.Application.Commands.RecordTechSession;
using PersonalHub.Modules.Tech.Application.Commands.ToggleTechResource;
using PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopic;
using PersonalHub.Modules.Tech.Application.Commands.UpdateTechTopicStatus;
using PersonalHub.Modules.Tech.Application.Contracts;
using PersonalHub.Modules.Tech.Application.Queries.GetTechRoadmapSummary;

namespace PersonalHub.Modules.Tech.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddTechModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<AddTechProjectCommand>, AddTechProjectCommandValidator>();
        services.AddScoped<IValidator<AddTechResourceCommand>, AddTechResourceCommandValidator>();
        services.AddScoped<IValidator<AddTechTopicCommand>, AddTechTopicCommandValidator>();
        services.AddScoped<IValidator<RecordTechSessionCommand>, RecordTechSessionCommandValidator>();
        services.AddScoped<IValidator<UpdateTechTopicCommand>, UpdateTechTopicCommandValidator>();
        services.AddScoped<IValidator<UpdateTechTopicStatusCommand>, UpdateTechTopicStatusCommandValidator>();

        services.AddQueryHandler<GetTechRoadmapSummaryQuery, TechRoadmapSummaryDto, GetTechRoadmapSummaryQueryHandler>();
        services.AddCommandHandler<AddTechProjectCommand, TechPortfolioProjectDto, AddTechProjectCommandHandler>();
        services.AddCommandHandler<AddTechResourceCommand, AddTechResourceCommandHandler>();
        services.AddCommandHandler<AddTechTopicCommand, TechTopicDto, AddTechTopicCommandHandler>();
        services.AddCommandHandler<DeleteTechProjectCommand, DeleteTechProjectCommandHandler>();
        services.AddCommandHandler<DeleteTechTopicCommand, DeleteTechTopicCommandHandler>();
        services.AddCommandHandler<RecordTechSessionCommand, Guid, RecordTechSessionCommandHandler>();
        services.AddCommandHandler<ToggleTechResourceCommand, ToggleTechResourceCommandHandler>();
        services.AddCommandHandler<UpdateTechTopicCommand, TechTopicDto, UpdateTechTopicCommandHandler>();
        services.AddCommandHandler<UpdateTechTopicStatusCommand, UpdateTechTopicStatusCommandHandler>();

        return services;
    }
}

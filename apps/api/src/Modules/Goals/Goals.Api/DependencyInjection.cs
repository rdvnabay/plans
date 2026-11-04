using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Goals.Api.Endpoints.CreateGoal;
using PersonalHub.Modules.Goals.Application;

namespace PersonalHub.Modules.Goals.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddGoalsModuleApi(this IServiceCollection services)
    {
        services.AddGoalsApplication();
        services.AddValidatorsFromAssemblyContaining<CreateGoalRequestValidator>();

        return services;
    }
}

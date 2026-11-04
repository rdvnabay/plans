using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Tech.Api.Endpoints.AddTechProject;
using PersonalHub.Modules.Tech.Application;

namespace PersonalHub.Modules.Tech.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddTechModuleApi(this IServiceCollection services)
    {
        services.AddTechApplication();
        services.AddValidatorsFromAssemblyContaining<AddTechProjectRequestValidator>();

        return services;
    }
}

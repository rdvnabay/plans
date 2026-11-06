using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Tech.Api.Endpoints.AddTechProject;

namespace PersonalHub.Modules.Tech.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddTechModuleApi(this IServiceCollection services)
    {
        services.AddValidatorsFromAssemblyContaining<AddTechProjectRequestValidator>();

        return services;
    }
}

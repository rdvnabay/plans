using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.Languages.Infrastructure.Repositories;

namespace PersonalHub.Modules.Languages.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddLanguagesModuleInfrastructure(this IServiceCollection services)
    {
        services.AddScoped<ILanguageRepository, SqlLanguageRepository>();
        services.AddScoped<ILanguagesActivityRepository, SqlLanguagesActivityApi>();
        return services;
    }
}

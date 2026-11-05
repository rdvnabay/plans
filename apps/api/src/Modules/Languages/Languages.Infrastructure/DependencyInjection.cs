using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Modules.Languages.Application.Abstractions;
using PersonalHub.Modules.Languages.Infrastructure.Persistence;
using PersonalHub.Modules.Languages.Infrastructure.Repositories;

namespace PersonalHub.Modules.Languages.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddLanguagesModuleInfrastructure(this IServiceCollection services)
    {
        services.AddScoped<ILanguageRepository, SqlLanguageRepository>();
        services.AddScoped<ILanguageProfileRepository, SqlLanguageProfileRepository>();
        services.AddScoped<IVocabularyCardRepository, SqlVocabularyCardRepository>();
        services.AddScoped<ILanguagesActivityRepository, SqlLanguagesActivityApi>();
        services.AddSingleton<IModuleModelConfiguration, LanguagesModelConfiguration>();
        return services;
    }
}

using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Domain.Islam.Abstractions;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Infrastructure.Persistence;
using PersonalHub.Modules.Islam.Infrastructure.Repositories;

namespace PersonalHub.Modules.Islam.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddIslamModuleInfrastructure(this IServiceCollection services)
    {
        services.AddScoped<IIslamRepository, SqlIslamRepository>();
        services.AddScoped<IIslamCategoryRepository, SqlIslamCategoryRepository>();
        services.AddScoped<IIslamActivityRepository, SqlIslamActivityApi>();
        services.AddScoped<IPrayerTrackingRepository, SqlPrayerTrackingRepository>();
        services.AddScoped<IQuranReadingProgressRepository, SqlQuranReadingProgressRepository>();
        services.AddSingleton<IModuleModelConfiguration, IslamModelConfiguration>();
        return services;
    }
}

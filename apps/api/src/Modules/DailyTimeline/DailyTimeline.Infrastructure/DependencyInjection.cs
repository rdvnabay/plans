using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Modules.DailyTimeline.Application.Abstractions;
using PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence;
using PersonalHub.Modules.DailyTimeline.Infrastructure.Repositories;

namespace PersonalHub.Modules.DailyTimeline.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddDailyTimelineModuleInfrastructure(this IServiceCollection services)
    {
        services.AddScoped<SqlDailyTimelineRepository>();
        services.AddScoped<IDailyTimelineRepository>(provider =>
            provider.GetRequiredService<SqlDailyTimelineRepository>());
        services.AddScoped<IDailyTimelineReadRepository>(provider =>
            provider.GetRequiredService<SqlDailyTimelineRepository>());
        services.AddSingleton<IModuleModelConfiguration, DailyTimelineModelConfiguration>();
        return services;
    }
}

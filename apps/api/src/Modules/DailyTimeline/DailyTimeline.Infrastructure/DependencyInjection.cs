using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Infrastructure.Data.Interceptors;
using PersonalHub.Modules.DailyTimeline.Application.Abstractions;
using PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence;
using PersonalHub.Modules.DailyTimeline.Infrastructure.Repositories;

namespace PersonalHub.Modules.DailyTimeline.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddDailyTimelineModuleInfrastructure(
        this IServiceCollection services,
        IConfiguration? configuration = null)
    {
        if (configuration is not null)
        {
            var connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
            services.AddDbContext<DailyTimelineDbContext>(options => options
                .UseSqlServer(connectionString)
                .AddInterceptors(new UniqueConstraintViolationInterceptor()));
        }

        services.AddScoped<IDailyTimelineRepository, SqlDailyTimelineRepository>();
        services.AddScoped<IDailyTimelineUnitOfWork, DailyTimelineUnitOfWork>();
        services.AddSingleton<IModuleModelConfiguration, DailyTimelineModelConfiguration>();
        return services;
    }
}

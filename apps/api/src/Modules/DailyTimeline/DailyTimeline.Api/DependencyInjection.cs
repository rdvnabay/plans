using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.DailyTimeline.Application;

namespace PersonalHub.Modules.DailyTimeline.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddDailyTimelineModuleApi(this IServiceCollection services)
    {
        services.AddDailyTimelineApplication();
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}

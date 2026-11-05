using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.DailyTimeline.Application;
using PersonalHub.BuildingBlocks.Web;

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

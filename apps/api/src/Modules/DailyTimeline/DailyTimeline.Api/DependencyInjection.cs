using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Web;

namespace PersonalHub.Modules.DailyTimeline.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddDailyTimelineModuleApi(this IServiceCollection services)
    {
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}

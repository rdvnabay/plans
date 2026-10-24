using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Application.Modules.DailyTimeline.Internal;
using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Application.Modules.DailyTimeline;

public static class DailyTimelineModule
{
    public static IServiceCollection AddDailyTimelineModule(this IServiceCollection services)
    {
        services.AddScoped<IDailyTimelineRecurringPlanApi, DailyTimelineRecurringPlanApi>();
        return services;
    }
}

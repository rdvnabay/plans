using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.DailyTimeline.Api.Endpoints.SaveDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Application;

namespace PersonalHub.Modules.DailyTimeline.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddDailyTimelineModuleApi(this IServiceCollection services)
    {
        services.AddDailyTimelineApplication();
        services.AddValidatorsFromAssemblyContaining<SaveDailyTimelineDayRequestValidator>();

        return services;
    }
}

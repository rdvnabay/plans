using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Application.Abstractions;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Application.Internal;
using PersonalHub.Modules.DailyTimeline.Application.Queries.GetDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddDailyTimelineApplication(this IServiceCollection services)
    {
        services.AddScoped(provider => new GetDailyTimelineDayQueryHandler(
            provider.GetRequiredService<IDailyTimelineRepository>(),
            provider.GetRequiredService<IRecurringPlanSchedule>()));

        services.AddScoped(provider => new SaveDailyTimelineDayCommandHandler(
            provider.GetRequiredService<IDailyTimelineRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<IRecurringPlanSchedule>(),
            provider.GetRequiredService<TimeProvider>()));

        services.AddScoped(provider => new DailyTimelineActivityCommandHandler(
            provider.GetRequiredService<IDailyTimelineRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<IRecurringPlanSchedule>(),
            provider.GetRequiredService<TimeProvider>()));

        services.AddScoped<IDailyTimelineRecurringPlanApi, DailyTimelineRecurringPlanApi>();

        return services;
    }
}

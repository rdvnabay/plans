using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Application.Internal;
using PersonalHub.Modules.DailyTimeline.Application.Queries.GetDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Application.Validation;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Contracts;
using PersonalHub.Domain.Abstractions;

namespace PersonalHub.Modules.DailyTimeline.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddDailyTimelineModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<SaveDailyTimelineDayRequest>, SaveDailyTimelineDayRequestValidator>();
        services.AddScoped<IValidator<SaveDailyTimelineActivityRequest>, SaveDailyTimelineActivityRequestValidator>();

        services.AddScoped(provider => new GetDailyTimelineDayQueryHandler(
            provider.GetRequiredService<IDailyTimelineRepository>(),
            provider.GetRequiredService<IRecurringPlanSchedule>()));

        services.AddScoped(provider => new SaveDailyTimelineDayCommandHandler(
            provider.GetRequiredService<IDailyTimelineRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<IRecurringPlanSchedule>(),
            provider.GetRequiredService<TimeProvider>(),
            provider.GetRequiredService<IValidator<SaveDailyTimelineDayRequest>>()));

        services.AddScoped(provider => new DailyTimelineActivityCommandHandler(
            provider.GetRequiredService<IDailyTimelineRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<IRecurringPlanSchedule>(),
            provider.GetRequiredService<TimeProvider>(),
            provider.GetRequiredService<IValidator<SaveDailyTimelineActivityRequest>>()));

        services.AddScoped<IDailyTimelineRecurringPlanApi, DailyTimelineRecurringPlanApi>();

        return services;
    }
}

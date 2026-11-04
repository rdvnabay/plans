using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Application.Abstractions;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Application.Internal;
using PersonalHub.Modules.DailyTimeline.Application.Queries.GetDailyTimelineDay;
using PersonalHub.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddDailyTimelineApplication(this IServiceCollection services)
    {
        services.AddScoped<DailyTimelineActivityOperations>();

        services.AddScoped<
            ICommandHandler<AddDailyTimelineActivityCommand, Guid>,
            AddDailyTimelineActivityCommandHandler>();

        services.AddScoped<
            ICommandHandler<UpdateDailyTimelineActivityCommand>,
            UpdateDailyTimelineActivityCommandHandler>();

        services.AddScoped<
            ICommandHandler<DeleteDailyTimelineActivityCommand>,
            DeleteDailyTimelineActivityCommandHandler>();

        services.AddScoped<
            ICommandHandler<SaveDailyTimelineDayCommand>,
            SaveDailyTimelineDayCommandHandler>();

        services.AddScoped<
            IQueryHandler<GetDailyTimelineDayQuery, GetDailyTimelineDayResponse>,
            GetDailyTimelineDayQueryHandler>();

        services.AddScoped<IDailyTimelineRecurringPlanApi, DailyTimelineRecurringPlanApi>();

        return services;
    }
}

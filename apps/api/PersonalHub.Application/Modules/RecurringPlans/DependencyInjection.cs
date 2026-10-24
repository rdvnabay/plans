using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.RecurringPlans.Abstractions;
using PersonalHub.Application.Modules.RecurringPlans.Commands.CreateRecurringPlan;
using PersonalHub.Application.Modules.RecurringPlans.Commands.DeleteRecurringPlanFrom;
using PersonalHub.Application.Modules.RecurringPlans.Commands.UpdateRecurringPlanFrom;
using PersonalHub.Application.Modules.RecurringPlans.Internal;
using PersonalHub.Application.Modules.RecurringPlans.Queries.GetRecurringPlan;
using PersonalHub.Application.Modules.RecurringPlans.Queries.GetRecurringPlans;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Application.Modules.RecurringPlans;

public static class RecurringPlansModule
{
    public static IServiceCollection AddRecurringPlansModule(this IServiceCollection services)
    {
        services.AddScoped<RecurringPlanCalendar>();
        services.AddScoped<RecurringPlanClientIds>();
        services.AddScoped<RecurringPlanChangeResultBuilder>();
        services.AddScoped<IRecurringPlanSchedule, RecurringPlanSchedule>();
        services.AddScoped<GetRecurringPlansQueryHandler>();
        services.AddScoped<GetRecurringPlanQueryHandler>();
        services.AddScoped<CreateRecurringPlanCommandHandler>(provider => new CreateRecurringPlanCommandHandler(
            provider.GetRequiredService<IRecurringPlanRepository>(),
            provider.GetRequiredService<IDailyTimelineRecurringPlanApi>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<RecurringPlanClientIds>(),
            provider.GetRequiredService<RecurringPlanCalendar>(),
            provider.GetRequiredService<RecurringPlanChangeResultBuilder>()));
        services.AddScoped<UpdateRecurringPlanFromCommandHandler>(provider => new UpdateRecurringPlanFromCommandHandler(
            provider.GetRequiredService<IRecurringPlanRepository>(),
            provider.GetRequiredService<IDailyTimelineRecurringPlanApi>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<RecurringPlanClientIds>(),
            provider.GetRequiredService<RecurringPlanCalendar>(),
            provider.GetRequiredService<RecurringPlanChangeResultBuilder>()));
        services.AddScoped<DeleteRecurringPlanFromCommandHandler>(provider => new DeleteRecurringPlanFromCommandHandler(
            provider.GetRequiredService<IRecurringPlanRepository>(),
            provider.GetRequiredService<IDailyTimelineRecurringPlanApi>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<RecurringPlanCalendar>(),
            provider.GetRequiredService<RecurringPlanChangeResultBuilder>()));

        return services;
    }
}

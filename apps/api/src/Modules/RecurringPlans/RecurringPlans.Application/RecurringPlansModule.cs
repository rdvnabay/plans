using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Application.Commands.CreateRecurringPlan;
using PersonalHub.Modules.RecurringPlans.Application.Commands.DeleteRecurringPlanFrom;
using PersonalHub.Modules.RecurringPlans.Application.Commands.UpdateRecurringPlanFrom;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Internal;
using PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlan;
using PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlans;
using PersonalHub.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Modules.RecurringPlans.Application;

public static class RecurringPlansModule
{
    public static IServiceCollection AddRecurringPlansModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<RecurringPlanCalendar>();
        services.AddScoped<RecurringPlanClientIds>();
        services.AddScoped<RecurringPlanChangeResultBuilder>();
        services.AddScoped<IRecurringPlanSchedule, RecurringPlanSchedule>();

        services.AddScoped<IValidator<CreateRecurringPlanCommand>, CreateRecurringPlanCommandValidator>();
        services.AddScoped<IValidator<UpdateRecurringPlanFromCommand>, UpdateRecurringPlanFromCommandValidator>();

        services.AddScoped(provider => new GetRecurringPlansQueryHandler(
            provider.GetRequiredService<IRecurringPlanRepository>()));
        services.AddScoped(provider => new GetRecurringPlanQueryHandler(
            provider.GetRequiredService<IRecurringPlanRepository>()));

        services.AddCommandHandler<CreateRecurringPlanCommand, RecurringPlanChangeDto, CreateRecurringPlanCommandHandler>(
            provider => new CreateRecurringPlanCommandHandler(
                provider.GetRequiredService<IRecurringPlanRepository>(),
                provider.GetRequiredService<IDailyTimelineRecurringPlanApi>(),
                provider.GetRequiredService<IUnitOfWork>(),
                provider.GetRequiredService<RecurringPlanClientIds>(),
                provider.GetRequiredService<RecurringPlanCalendar>(),
                provider.GetRequiredService<RecurringPlanChangeResultBuilder>()));

        services.AddCommandHandler<UpdateRecurringPlanFromCommand, RecurringPlanChangeDto, UpdateRecurringPlanFromCommandHandler>(
            provider => new UpdateRecurringPlanFromCommandHandler(
                provider.GetRequiredService<IRecurringPlanRepository>(),
                provider.GetRequiredService<IDailyTimelineRecurringPlanApi>(),
                provider.GetRequiredService<IUnitOfWork>(),
                provider.GetRequiredService<RecurringPlanClientIds>(),
                provider.GetRequiredService<RecurringPlanCalendar>(),
                provider.GetRequiredService<RecurringPlanChangeResultBuilder>()));

        services.AddCommandHandler<DeleteRecurringPlanFromCommand, RecurringPlanChangeDto, DeleteRecurringPlanFromCommandHandler>(
            provider => new DeleteRecurringPlanFromCommandHandler(
                provider.GetRequiredService<IRecurringPlanRepository>(),
                provider.GetRequiredService<IDailyTimelineRecurringPlanApi>(),
                provider.GetRequiredService<IUnitOfWork>(),
                provider.GetRequiredService<RecurringPlanCalendar>(),
                provider.GetRequiredService<RecurringPlanChangeResultBuilder>()));

        return services;
    }
}

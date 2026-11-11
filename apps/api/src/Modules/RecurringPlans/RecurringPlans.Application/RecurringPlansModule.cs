using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.RecurringPlans.Application.Commands.CreateRecurringPlan;
using PersonalHub.Modules.RecurringPlans.Application.Commands.DeleteRecurringPlanFrom;
using PersonalHub.Modules.RecurringPlans.Application.Commands.UpdateRecurringPlanFrom;
using PersonalHub.Modules.RecurringPlans.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Application.Internal;
using PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlan;
using PersonalHub.Modules.RecurringPlans.Application.Queries.GetRecurringPlans;
using PersonalHub.Modules.RecurringPlans.Application.Time;
using PersonalHub.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Modules.RecurringPlans.Application;

public static class RecurringPlansModule
{
    public static IServiceCollection AddRecurringPlansModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<IRecurringPlanClock, RecurringPlanClockAdapter>();
        services.AddScoped<RecurringPlanCalendar>();
        services.AddScoped<RecurringPlanClientIds>();
        services.AddScoped<RecurringPlanChangeResultBuilder>();
        services.AddScoped<IRecurringPlanSchedule, RecurringPlanSchedule>();

        services.AddScoped<IValidator<CreateRecurringPlanCommand>, CreateRecurringPlanCommandValidator>();
        services.AddScoped<IValidator<UpdateRecurringPlanFromCommand>, UpdateRecurringPlanFromCommandValidator>();

        services.AddQueryHandler<GetRecurringPlansQuery, IReadOnlyList<RecurringPlanDto>, GetRecurringPlansQueryHandler>();
        services.AddQueryHandler<GetRecurringPlanQuery, RecurringPlanDto, GetRecurringPlanQueryHandler>();

        services.AddCommandHandler<CreateRecurringPlanCommand, RecurringPlanChangeDto, CreateRecurringPlanCommandHandler>();
        services.AddCommandHandler<UpdateRecurringPlanFromCommand, RecurringPlanChangeDto, UpdateRecurringPlanFromCommandHandler>();
        services.AddCommandHandler<DeleteRecurringPlanFromCommand, RecurringPlanChangeDto, DeleteRecurringPlanFromCommandHandler>();

        return services;
    }
}

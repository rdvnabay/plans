using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.RecurringPlans.Api.Validation;
using PersonalHub.Modules.RecurringPlans.Application;

namespace PersonalHub.Modules.RecurringPlans.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddRecurringPlansModuleApi(this IServiceCollection services)
    {
        services.AddRecurringPlansModule();
        services.AddValidatorsFromAssemblyContaining<CreateRecurringPlanRequestValidator>();
        return services;
    }
}

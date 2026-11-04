using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Health.Api.Endpoints.RecordDailySteps;
using PersonalHub.Modules.Health.Application;

namespace PersonalHub.Modules.Health.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddHealthModuleApi(this IServiceCollection services)
    {
        services.AddHealthApplication();
        services.AddValidatorsFromAssemblyContaining<RecordDailyStepsRequestValidator>();
        return services;
    }
}

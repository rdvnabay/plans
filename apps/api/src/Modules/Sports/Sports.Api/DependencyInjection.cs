using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Sports.Api.Endpoints.RecordSportSession;
using PersonalHub.Modules.Sports.Application;

namespace PersonalHub.Modules.Sports.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddSportsModuleApi(this IServiceCollection services)
    {
        services.AddSportsApplication();
        services.AddValidatorsFromAssemblyContaining<RecordSportSessionRequestValidator>();

        return services;
    }
}

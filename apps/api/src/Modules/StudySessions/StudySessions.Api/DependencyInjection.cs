using FluentValidation;
using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.StudySessions.Api.Endpoints.AdjustStudySession;
using PersonalHub.Modules.StudySessions.Api.Endpoints.CreateStudySession;
using PersonalHub.Modules.StudySessions.Application;

namespace PersonalHub.Modules.StudySessions.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddStudySessionsModuleApi(this IServiceCollection services)
    {
        services.AddStudySessionsApplication();
        services.AddValidatorsFromAssemblyContaining<CreateStudySessionRequestValidator>();
        services.AddValidatorsFromAssemblyContaining<AdjustStudySessionRequestValidator>();

        return services;
    }
}

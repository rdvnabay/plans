using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.StudySessions.Application;
using PersonalHub.Modules.StudySessions.Application.Commands.AdjustStudySession;
using PersonalHub.Modules.StudySessions.Application.Commands.CreateStudySession;
using PersonalHub.Modules.StudySessions.Application.Commands.UpdateExamStudySession;

namespace PersonalHub.Modules.StudySessions.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddStudySessionsModuleApi(this IServiceCollection services)
    {
        services.AddStudySessionsApplication();
        services.AddEndpoints(typeof(DependencyInjection).Assembly);

        services.AddScoped<IValidator<CreateStudySessionCommand>, CreateStudySessionCommandValidator>();
        services.AddScoped<IValidator<AdjustStudySessionCommand>, AdjustStudySessionCommandValidator>();
        services.AddScoped<IValidator<UpdateExamStudySessionCommand>, UpdateExamStudySessionCommandValidator>();

        return services;
    }
}

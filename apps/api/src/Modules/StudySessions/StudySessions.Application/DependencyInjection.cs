using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.StudySessions.Application.Commands.AdjustStudySession;
using PersonalHub.Modules.StudySessions.Application.Commands.CreateStudySession;
using PersonalHub.Modules.StudySessions.Application.Commands.DeleteStudySession;
using PersonalHub.Modules.StudySessions.Application.Commands.UpdateExamStudySession;
using PersonalHub.Modules.StudySessions.Application.Queries.GetStudySessions;

namespace PersonalHub.Modules.StudySessions.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddStudySessionsApplication(this IServiceCollection services)
    {
        services.AddScoped<GetStudySessionsQueryHandler>();
        services.AddScoped<CreateStudySessionCommandHandler>();
        services.AddScoped<UpdateExamStudySessionCommandHandler>();
        services.AddScoped<AdjustStudySessionCommandHandler>();
        services.AddScoped<DeleteStudySessionCommandHandler>();
        return services;
    }
}

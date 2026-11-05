using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Domain.Abstractions;
using PersonalHub.Modules.Exams.Infrastructure.Persistence;
using PersonalHub.Modules.Exams.Infrastructure.Repositories;

namespace PersonalHub.Modules.Exams.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddExamsModuleInfrastructure(this IServiceCollection services)
    {
        services.AddScoped<IExamRepository, SqlExamRepository>();
        services.AddScoped<IMockExamRepository, SqlMockExamRepository>();
        services.AddScoped<IExamCurriculumRepository, SqlExamCurriculumRepository>();
        services.AddScoped<IExamStudySessionReader, ExamStudySessionReader>();
        services.AddScoped<IExamTimeZoneProvider, ExamTimeZoneProvider>();
        services.AddSingleton<IModuleModelConfiguration, ExamsModelConfiguration>();
        return services;
    }
}

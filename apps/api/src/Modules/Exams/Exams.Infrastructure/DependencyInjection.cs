using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure;
using PersonalHub.Infrastructure.Data.Interceptors;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Domain.Abstractions;
using PersonalHub.Modules.Exams.Infrastructure.Persistence;
using PersonalHub.Modules.Exams.Infrastructure.Repositories;

namespace PersonalHub.Modules.Exams.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddExamsModuleInfrastructure(
        this IServiceCollection services,
        IConfiguration? configuration = null)
    {
        if (configuration is not null)
        {
            var connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
            services.AddDbContext<ExamsDbContext>(options => options
                .UseSqlServer(connectionString)
                .AddInterceptors(new UniqueConstraintViolationInterceptor()));
        }

        services.AddScoped<IExamRepository, SqlExamRepository>();
        services.AddScoped<IMockExamRepository, SqlMockExamRepository>();
        services.AddScoped<IExamCurriculumRepository, SqlExamCurriculumRepository>();
        services.AddScoped<IExamStudySessionReader, ExamStudySessionReader>();
        services.AddScoped<IExamTimeZoneProvider, ExamTimeZoneProvider>();
        services.AddScoped<IExamsUnitOfWork, ExamsUnitOfWork>();
        services.AddSingleton<IModuleModelConfiguration, ExamsModelConfiguration>();
        return services;
    }
}

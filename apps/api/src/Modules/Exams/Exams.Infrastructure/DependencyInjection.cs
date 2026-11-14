using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Infrastructure.Data.Interceptors;
using PersonalHub.Modules.Exams.Application.Abstractions;
using PersonalHub.Modules.Exams.Domain.Abstractions;
using PersonalHub.Modules.Exams.Infrastructure.Persistence;
using PersonalHub.Modules.Exams.Infrastructure.Repositories;
using PersonalHub.Modules.Exams.Infrastructure.Seeding;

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
                .UseSqlServer(
                    connectionString,
                    sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "exams"))
                .AddInterceptors(new UniqueConstraintViolationInterceptor()));
        }

        services.AddScoped<IExamRepository, ExamRepository>();
        services.AddScoped<IExamGoalRepository, ExamGoalRepository>();
        services.AddScoped<IMockExamRepository, MockExamRepository>();
        services.AddScoped<IExamCurriculumRepository, ExamCurriculumRepository>();
        services.AddScoped<IExamStudySessionReader, ExamStudySessionReader>();
        services.AddScoped<IExamTimeZoneProvider, ExamTimeZoneProvider>();
        services.AddScoped<IExamsUnitOfWork, ExamsUnitOfWork>();
        return services;
    }

    public static async Task MigrateExamsDatabaseAsync(this IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ExamsDbContext>();
        await context.Database.MigrateAsync();
        await ExamsDataSeeder.SeedCurriculumAsync(context);
    }
}

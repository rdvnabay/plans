using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Courses.Application.Abstractions;
using PersonalHub.Modules.Courses.Domain.Abstractions;
using PersonalHub.Modules.Courses.Infrastructure.Persistence;
using PersonalHub.Modules.Courses.Infrastructure.Persistence.Repositories;

namespace PersonalHub.Modules.Courses.Infrastructure;

public static class CoursesModule
{
    public static Task MigrateCoursesDatabaseAsync(
        this IServiceProvider services,
        CancellationToken cancellationToken = default)
    {
        var dbContext = services.GetRequiredService<CoursesDbContext>();
        return dbContext.Database.MigrateAsync(cancellationToken);
    }

    public static IServiceCollection AddCoursesModuleInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");
        services.AddDbContext<CoursesDbContext>(options => options.UseSqlServer(
            connectionString,
            sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "courses")));
        services.AddScoped<ICourseSettingsRepository, CourseSettingsRepository>();
        services.AddScoped<ICourseRepository, CourseRepository>();
        services.AddScoped<ICourseSlotRepository, CourseSlotRepository>();
        services.AddScoped<ICoursesUnitOfWork, CoursesUnitOfWork>();
        return services;
    }
}

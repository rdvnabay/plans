using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Auth.Infrastructure;
using PersonalHub.Modules.Auth.Infrastructure.Persistence;
using PersonalHub.Modules.Books.Infrastructure;
using PersonalHub.Modules.Budget.Infrastructure;
using PersonalHub.Modules.Courses.Infrastructure;
using PersonalHub.Modules.DailyTimeline.Infrastructure;
using PersonalHub.Modules.Exams.Infrastructure;
using PersonalHub.Modules.Goals.Infrastructure;
using PersonalHub.Modules.Health.Infrastructure;
using PersonalHub.Modules.Islam.Infrastructure;
using PersonalHub.Modules.Languages.Infrastructure;
using PersonalHub.Modules.RecurringPlans.Infrastructure;
using PersonalHub.Modules.Sports.Infrastructure;
using PersonalHub.Modules.StudySessions.Infrastructure;
using PersonalHub.Modules.Tech.Infrastructure;
using PersonalHub.Modules.Users.Infrastructure;

namespace PersonalHub.Api.Configuration;

public static class DevelopmentDatabaseExtensions
{
    /// <summary>
    /// Applies pending migrations and seeds the curriculum in Development; a no-op elsewhere. Kept out of
    /// <c>Program.cs</c> so the composition root only registers services and orders the pipeline.
    /// </summary>
    public static async Task UseDevelopmentDatabaseAsync(this WebApplication app)
    {
        if (!app.Environment.IsDevelopment())
        {
            return;
        }

        using var scope = app.Services.CreateScope();
        var connectionString = scope.ServiceProvider.GetRequiredService<AuthDbContext>().Database.GetConnectionString();
        if (!await IsSqlServerReachableAsync(connectionString))
        {
            Console.WriteLine("SQL Server is unavailable; development migrations and curriculum seeding were skipped.");
            return;
        }

        // Every module owns its schema and migration history; MigrateAsync creates the database when it is missing.
        var services = scope.ServiceProvider;
        await services.MigrateAuthDatabaseAsync();
        await services.MigrateUsersDatabaseAsync();
        await services.MigrateBooksDatabaseAsync();
        await services.MigrateBudgetDatabaseAsync();
        await services.MigrateCoursesDatabaseAsync();
        await services.MigrateDailyTimelineDatabaseAsync();
        await services.MigrateExamsDatabaseAsync();
        await services.MigrateGoalsDatabaseAsync();
        await services.MigrateHealthDatabaseAsync();
        await services.MigrateIslamDatabaseAsync();
        await services.MigrateLanguagesDatabaseAsync();
        await services.MigrateRecurringPlansDatabaseAsync();
        await services.MigrateSportsDatabaseAsync();
        await services.MigrateStudySessionsDatabaseAsync();
        await services.MigrateTechDatabaseAsync();
    }

    /// <summary>
    /// Checks the server through <c>master</c> so a dropped or not-yet-created application database is still migrated.
    /// </summary>
    private static async Task<bool> IsSqlServerReachableAsync(string? connectionString)
    {
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            return false;
        }

        var builder = new SqlConnectionStringBuilder(connectionString) { InitialCatalog = "master" };
        try
        {
            await using var connection = new SqlConnection(builder.ConnectionString);
            await connection.OpenAsync();
            return true;
        }
        catch (SqlException)
        {
            return false;
        }
    }
}

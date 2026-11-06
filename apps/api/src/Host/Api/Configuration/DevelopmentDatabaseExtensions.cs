using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Auth.Infrastructure;
using PersonalHub.Modules.Auth.Infrastructure.Persistence;
using PersonalHub.Modules.Budget.Infrastructure;
using PersonalHub.Modules.DailyTimeline.Infrastructure;
using PersonalHub.Modules.Exams.Infrastructure;
using PersonalHub.Modules.Health.Infrastructure;
using PersonalHub.Modules.Sports.Infrastructure;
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
        var dbContext = scope.ServiceProvider.GetRequiredService<AuthDbContext>();
        if (await dbContext.Database.CanConnectAsync())
        {
            await scope.ServiceProvider.MigrateAuthDatabaseAsync();
            await scope.ServiceProvider.MigrateUsersDatabaseAsync();
            await scope.ServiceProvider.MigrateSportsDatabaseAsync();
            await scope.ServiceProvider.MigrateBudgetDatabaseAsync();
            await scope.ServiceProvider.MigrateDailyTimelineDatabaseAsync();
            await scope.ServiceProvider.MigrateExamsDatabaseAsync();
            await scope.ServiceProvider.MigrateHealthDatabaseAsync();
            return;
        }

        Console.WriteLine("SQL Server is unavailable; development migrations and curriculum seeding were skipped.");
    }
}

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Books.Infrastructure.Persistence;
using PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence;
using PersonalHub.Modules.Exams.Infrastructure.Persistence;
using PersonalHub.Modules.Goals.Infrastructure.Persistence;
using PersonalHub.Modules.Health.Infrastructure.Persistence;
using PersonalHub.Modules.Islam.Infrastructure.Persistence;
using PersonalHub.Modules.Languages.Infrastructure.Persistence;
using PersonalHub.Modules.RecurringPlans.Infrastructure.Persistence;
using PersonalHub.Modules.Sports.Infrastructure.Persistence;
using PersonalHub.Modules.StudySessions.Infrastructure.Persistence;
using PersonalHub.Modules.Tech.Infrastructure.Persistence;

namespace PersonalHub.Api;

public sealed class PersonalHubDbContextFactory : IDesignTimeDbContextFactory<PersonalHubDbContext>
{
    public PersonalHubDbContext CreateDbContext(string[] args)
    {
        var environmentName = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? Environments.Development;
        var configuration = new ConfigurationBuilder()
            .SetBasePath(AppContext.BaseDirectory)
            .AddJsonFile("appsettings.json", optional: true)
            .AddJsonFile($"appsettings.{environmentName}.json", optional: true)
            .AddUserSecrets<PersonalHubDbContextFactory>(optional: true)
            .AddEnvironmentVariables()
            .Build();

        var connectionString = configuration.GetConnectionString(PersonalHubDbContext.ConnectionStringName)
            ?? throw new InvalidOperationException(
                $"Configure ConnectionStrings:{PersonalHubDbContext.ConnectionStringName} in Development settings, User Secrets, or environment variables before running EF migrations.");

        var options = new DbContextOptionsBuilder<PersonalHubDbContext>()
            .UseSqlServer(connectionString)
            .Options;

        return new PersonalHubDbContext(options, [
            new BooksModelConfiguration(),
            new SportsModelConfiguration(),
            new LanguagesModelConfiguration(),
            new TechModelConfiguration(),
            new IslamModelConfiguration(),
            new ExamsModelConfiguration(),
            new HealthModelConfiguration(),
            new GoalModelConfiguration(),
            new DailyTimelineModelConfiguration(),
            new StudySessionModelConfiguration(),
            new RecurringPlanModelConfiguration(),
        ]);
    }
}

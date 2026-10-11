using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Api;

public sealed class PersonalHubDbContextFactory : IDesignTimeDbContextFactory<PersonalHubDbContext>
{
    public PersonalHubDbContext CreateDbContext(string[] args)
    {
        var environmentName = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "Development";
        var configuration = new ConfigurationBuilder()
            .SetBasePath(AppContext.BaseDirectory)
            .AddJsonFile("appsettings.json", optional: true)
            .AddJsonFile($"appsettings.{environmentName}.json", optional: true)
            .AddUserSecrets<PersonalHubDbContextFactory>(optional: true)
            .AddEnvironmentVariables()
            .Build();

        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException(
                "Configure ConnectionStrings:DefaultConnection in Development settings, User Secrets, or environment variables before running EF migrations.");

        var options = new DbContextOptionsBuilder<PersonalHubDbContext>()
            .UseSqlServer(connectionString)
            .Options;

        return new PersonalHubDbContext(options);
    }
}

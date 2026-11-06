using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Hosting;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Infrastructure;
using PersonalHub.Modules.Auth.Infrastructure.Persistence;
using PersonalHub.Modules.Books.Infrastructure.Persistence;
using PersonalHub.Modules.Budget.Infrastructure.Persistence;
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
using PersonalHub.Modules.Users.Infrastructure.Persistence;

namespace PersonalHub.Tests.Auth;

/// <summary>
/// Hosts the real API pipeline (non-Development, so no guest access) over an in-memory SQLite database
/// with a fake Google validator. Each factory instance is an isolated database.
/// </summary>
public sealed class AuthApiFactory : WebApplicationFactory<Program>
{
    public const string AdminEmail = "yonetici@example.com";
    private readonly SqliteConnection connection = new("DataSource=:memory:");
    private readonly string keysPath = Path.Combine(Path.GetTempPath(), "personalhub-tests-keys", Guid.NewGuid().ToString("N"));

    public int CredentialsPermitLimit { get; init; } = 1000;
    public FakeEmailTransport Mailbox { get; } = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        connection.Open();
        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:DefaultConnection", "Server=unused;Database=unused");
        builder.UseSetting("DataProtection:KeysPath", keysPath);
        builder.UseSetting("Auth:Jwt:SigningKey", "test-signing-key-that-is-long-enough-for-hmac-sha256");
        builder.UseSetting("Auth:Google:ClientIds:0", "test-client.apps.googleusercontent.com");
        builder.UseSetting("Auth:AdministratorEmails:0", AdminEmail);
        builder.UseSetting("Auth:CredentialsPermitLimit", CredentialsPermitLimit.ToString(System.Globalization.CultureInfo.InvariantCulture));
        builder.UseSetting("Auth:TokenPermitLimit", "1000");

        builder.ConfigureTestServices(services =>
        {
            services.RemoveAll<DbContextOptions<AuthDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<AuthDbContext>>();
            services.AddDbContext<AuthDbContext>(options => options.UseSqlite(connection).ReplaceService<IModelCustomizer, SqliteCompatibleModelCustomizer>());
            services.RemoveAll<DbContextOptions<UsersDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<UsersDbContext>>();
            services.AddDbContext<UsersDbContext>(options => options.UseSqlite(connection));
            services.RemoveAll<DbContextOptions<BooksDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<BooksDbContext>>();
            services.AddDbContext<BooksDbContext>(options => options.UseSqlite(connection));
            services.RemoveAll<DbContextOptions<DailyTimelineDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<DailyTimelineDbContext>>();
            services.AddDbContext<DailyTimelineDbContext>(options => options.UseSqlite(connection));
            services.RemoveAll<DbContextOptions<ExamsDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<ExamsDbContext>>();
            services.AddDbContext<ExamsDbContext>(options => options.UseSqlite(connection));
            services.RemoveAll<DbContextOptions<GoalsDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<GoalsDbContext>>();
            services.AddDbContext<GoalsDbContext>(options => options.UseSqlite(connection));
            services.RemoveAll<DbContextOptions<HealthDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<HealthDbContext>>();
            services.AddDbContext<HealthDbContext>(options => options.UseSqlite(connection));
            services.RemoveAll<DbContextOptions<LanguagesDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<LanguagesDbContext>>();
            services.AddDbContext<LanguagesDbContext>(options => options.UseSqlite(connection));
            services.RemoveAll<DbContextOptions<IslamDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<IslamDbContext>>();
            services.AddDbContext<IslamDbContext>(options => options.UseSqlite(connection));
            services.RemoveAll<DbContextOptions<SportsDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<SportsDbContext>>();
            services.AddDbContext<SportsDbContext>(options => options.UseSqlite(connection));
            services.RemoveAll<DbContextOptions<TechDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<TechDbContext>>();
            services.AddDbContext<TechDbContext>(options => options.UseSqlite(connection));
            services.RemoveAll<DbContextOptions<StudySessionsDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<StudySessionsDbContext>>();
            services.AddDbContext<StudySessionsDbContext>(options => options.UseSqlite(connection));
            services.RemoveAll<DbContextOptions<RecurringPlansDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<RecurringPlansDbContext>>();
            services.AddDbContext<RecurringPlansDbContext>(options => options.UseSqlite(connection));
            services.RemoveAll<DbContextOptions<BudgetDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<BudgetDbContext>>();
            services.AddDbContext<BudgetDbContext>(options => options.UseSqlite(connection));
            services.RemoveAll<IGoogleIdTokenValidator>();
            services.AddSingleton<IGoogleIdTokenValidator, FakeGoogleIdTokenValidator>();
            services.RemoveAll<IEmailTransport>();
            services.AddSingleton<IEmailTransport>(Mailbox);
        });
    }

    protected override IHost CreateHost(IHostBuilder builder)
    {
        var host = base.CreateHost(builder);
        using var scope = host.Services.CreateScope();
        scope.ServiceProvider.GetRequiredService<AuthDbContext>().Database.EnsureCreated();
        scope.ServiceProvider.GetRequiredService<UsersDbContext>().Database.EnsureCreated();
        scope.ServiceProvider.GetRequiredService<BooksDbContext>().Database.EnsureCreated();
        scope.ServiceProvider.GetRequiredService<DailyTimelineDbContext>().Database.EnsureCreated();
        scope.ServiceProvider.GetRequiredService<ExamsDbContext>().Database.EnsureCreated();
        scope.ServiceProvider.GetRequiredService<GoalsDbContext>().Database.EnsureCreated();
        scope.ServiceProvider.GetRequiredService<HealthDbContext>().Database.EnsureCreated();
        scope.ServiceProvider.GetRequiredService<LanguagesDbContext>().Database.EnsureCreated();
        scope.ServiceProvider.GetRequiredService<IslamDbContext>().Database.EnsureCreated();
        scope.ServiceProvider.GetRequiredService<SportsDbContext>().Database.EnsureCreated();
        scope.ServiceProvider.GetRequiredService<TechDbContext>().Database.EnsureCreated();
        scope.ServiceProvider.GetRequiredService<StudySessionsDbContext>().Database.EnsureCreated();
        scope.ServiceProvider.GetRequiredService<RecurringPlansDbContext>().Database.EnsureCreated();
        scope.ServiceProvider.GetRequiredService<BudgetDbContext>().Database.EnsureCreated();
        return host;
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing) connection.Dispose();
    }
}

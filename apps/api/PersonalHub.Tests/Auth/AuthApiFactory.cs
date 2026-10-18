using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Hosting;
using PersonalHub.Api.Identity.Auth;
using PersonalHub.Api.Identity.Auth.Email;
using PersonalHub.Infrastructure.Data;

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
            services.RemoveAll<DbContextOptions<PersonalHubDbContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<PersonalHubDbContext>>();
            services.AddDbContext<PersonalHubDbContext>(options => options.UseSqlite(connection).ReplaceService<IModelCustomizer, SqliteCompatibleModelCustomizer>());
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
        scope.ServiceProvider.GetRequiredService<PersonalHubDbContext>().Database.EnsureCreated();
        return host;
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing) connection.Dispose();
    }
}

/// <summary>Accepts tokens of the form "google|subject|email|verified" so tests control the identity.</summary>
public sealed class FakeGoogleIdTokenValidator : IGoogleIdTokenValidator
{
    public Task<GoogleIdentity?> ValidateAsync(string? idToken, CancellationToken cancellationToken)
    {
        var parts = idToken?.Split('|');
        return Task.FromResult(parts is ["google", var subject, var email, var verified]
            ? new GoogleIdentity(subject, email, verified == "true")
            : null);
    }
}

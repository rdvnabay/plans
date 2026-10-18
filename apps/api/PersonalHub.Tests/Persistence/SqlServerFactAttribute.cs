namespace PersonalHub.Tests.Persistence;

/// <summary>
/// Runs a test against a real SQL Server so migrations and relational constraints are exercised.
/// Uses PERSONALHUB_TEST_SQLSERVER (a server-level connection string) when set, LocalDB on Windows otherwise,
/// and skips elsewhere.
/// </summary>
public sealed class SqlServerFactAttribute : FactAttribute
{
    private const string ConnectionStringVariable = "PERSONALHUB_TEST_SQLSERVER";
    private const string LocalDbConnectionString = @"Server=(localdb)\MSSQLLocalDB;Integrated Security=true;TrustServerCertificate=True";

    public SqlServerFactAttribute()
    {
        if (ServerConnectionString is null)
            Skip = $"SQL Server yok: {ConnectionStringVariable} tanımlayın veya Windows'ta LocalDB kurun.";
    }

    public static string? ServerConnectionString =>
        Environment.GetEnvironmentVariable(ConnectionStringVariable) is { Length: > 0 } configured
            ? configured
            : OperatingSystem.IsWindows() ? LocalDbConnectionString : null;
}

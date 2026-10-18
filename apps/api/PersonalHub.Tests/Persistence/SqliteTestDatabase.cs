using System.Data.Common;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.EntityFrameworkCore.Infrastructure;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Tests.Auth;

namespace PersonalHub.Tests.Persistence;

/// <summary>
/// In-memory SQLite database for exercising real repositories, with a counter of executed SQL commands
/// so query-count regressions (N+1) can be asserted.
/// </summary>
public sealed class SqliteTestDatabase : IAsyncDisposable
{
    private readonly SqliteConnection connection = new("DataSource=:memory:");
    private readonly CommandCounter counter = new();

    private SqliteTestDatabase() { }

    public int CommandCount => counter.Count;

    public static async Task<SqliteTestDatabase> CreateAsync()
    {
        var database = new SqliteTestDatabase();
        await database.connection.OpenAsync();
        await using var context = database.CreateContext();
        await context.Database.EnsureCreatedAsync();
        return database;
    }

    public PersonalHubDbContext CreateContext() => new(new DbContextOptionsBuilder<PersonalHubDbContext>()
        .UseSqlite(connection)
        .ReplaceService<IModelCustomizer, SqliteCompatibleModelCustomizer>()
        .AddInterceptors(counter)
        .Options);

    public void ResetCommandCount() => counter.Count = 0;

    public async ValueTask DisposeAsync() => await connection.DisposeAsync();

    private sealed class CommandCounter : DbCommandInterceptor
    {
        public int Count { get; set; }

        public override ValueTask<InterceptionResult<DbDataReader>> ReaderExecutingAsync(
            DbCommand command, CommandEventData eventData, InterceptionResult<DbDataReader> result, CancellationToken cancellationToken = default)
        {
            Count++;
            return base.ReaderExecutingAsync(command, eventData, result, cancellationToken);
        }

        public override ValueTask<InterceptionResult<int>> NonQueryExecutingAsync(
            DbCommand command, CommandEventData eventData, InterceptionResult<int> result, CancellationToken cancellationToken = default)
        {
            Count++;
            return base.NonQueryExecutingAsync(command, eventData, result, cancellationToken);
        }

        public override ValueTask<InterceptionResult<object>> ScalarExecutingAsync(
            DbCommand command, CommandEventData eventData, InterceptionResult<object> result, CancellationToken cancellationToken = default)
        {
            Count++;
            return base.ScalarExecutingAsync(command, eventData, result, cancellationToken);
        }
    }
}

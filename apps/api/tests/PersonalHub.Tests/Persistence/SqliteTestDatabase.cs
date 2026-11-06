using System.Data.Common;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.EntityFrameworkCore.Infrastructure;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Books.Infrastructure.Persistence;
using PersonalHub.Modules.Exams.Infrastructure.Persistence;
using PersonalHub.Modules.Goals.Infrastructure.Persistence;
using PersonalHub.Modules.Health.Infrastructure.Persistence;
using PersonalHub.Modules.Languages.Infrastructure.Persistence;
using PersonalHub.Modules.Islam.Infrastructure.Persistence;
using PersonalHub.Modules.Sports.Infrastructure.Persistence;
using PersonalHub.Modules.Tech.Infrastructure.Persistence;
using PersonalHub.Modules.StudySessions.Infrastructure.Persistence;
using PersonalHub.Modules.RecurringPlans.Infrastructure.Persistence;
using PersonalHub.Modules.Budget.Infrastructure.Persistence;
using PersonalHub.Tests.Auth;

namespace PersonalHub.Tests.Persistence;

/// <summary>
/// In-memory SQLite database for exercising real repositories, with a counter of executed SELECT queries
/// so query-count regressions (N+1) can be asserted. Writes are not counted: SQLite does not batch them.
/// </summary>
public sealed class SqliteTestDatabase : IAsyncDisposable
{
    private readonly SqliteConnection connection = new("DataSource=:memory:");
    private readonly SelectQueryCounter counter = new();

    private SqliteTestDatabase() { }

    public int QueryCount => counter.Count;

    public static async Task<SqliteTestDatabase> CreateAsync()
    {
        var database = new SqliteTestDatabase();
        await database.connection.OpenAsync();
        await using var context = database.CreateContext();
        await context.Database.EnsureCreatedAsync();
        await using var booksContext = database.CreateBooksContext();
        await booksContext.Database.EnsureCreatedAsync();
        await using var examsContext = database.CreateExamsContext();
        await examsContext.Database.EnsureCreatedAsync();
        await using var goalsContext = database.CreateGoalsContext();
        await goalsContext.Database.EnsureCreatedAsync();
        await using var healthContext = database.CreateHealthContext();
        await healthContext.Database.EnsureCreatedAsync();
        await using var languagesContext = database.CreateLanguagesContext();
        await languagesContext.Database.EnsureCreatedAsync();
        await using var islamContext = database.CreateIslamContext();
        await islamContext.Database.EnsureCreatedAsync();
        await using var sportsContext = database.CreateSportsContext();
        await sportsContext.Database.EnsureCreatedAsync();
        await using var techContext = database.CreateTechContext();
        await techContext.Database.EnsureCreatedAsync();
        await using var studySessionsContext = database.CreateStudySessionsContext();
        await studySessionsContext.Database.EnsureCreatedAsync();
        await using var recurringPlansContext = database.CreateRecurringPlansContext();
        await recurringPlansContext.Database.EnsureCreatedAsync();
        await using var budgetContext = database.CreateBudgetContext();
        await budgetContext.Database.EnsureCreatedAsync();
        return database;
    }

    public PersonalHubDbContext CreateContext() => new(new DbContextOptionsBuilder<PersonalHubDbContext>()
        .UseSqlite(connection)
        .ReplaceService<IModelCustomizer, SqliteCompatibleModelCustomizer>()
        .AddInterceptors(counter)
        .Options);

    internal BooksDbContext CreateBooksContext() => new(new DbContextOptionsBuilder<BooksDbContext>()
        .UseSqlite(connection)
        .AddInterceptors(counter)
        .Options);

    internal ExamsDbContext CreateExamsContext() => new(new DbContextOptionsBuilder<ExamsDbContext>()
        .UseSqlite(connection)
        .AddInterceptors(counter)
        .Options);

    internal GoalsDbContext CreateGoalsContext() => new(new DbContextOptionsBuilder<GoalsDbContext>()
        .UseSqlite(connection)
        .AddInterceptors(counter)
        .Options);

    internal HealthDbContext CreateHealthContext() => new(new DbContextOptionsBuilder<HealthDbContext>()
        .UseSqlite(connection)
        .AddInterceptors(counter)
        .Options);

    internal LanguagesDbContext CreateLanguagesContext() => new(new DbContextOptionsBuilder<LanguagesDbContext>()
        .UseSqlite(connection)
        .AddInterceptors(counter)
        .Options);

    internal IslamDbContext CreateIslamContext() => new(new DbContextOptionsBuilder<IslamDbContext>()
        .UseSqlite(connection)
        .AddInterceptors(counter)
        .Options);

    internal SportsDbContext CreateSportsContext() => new(new DbContextOptionsBuilder<SportsDbContext>()
        .UseSqlite(connection)
        .AddInterceptors(counter)
        .Options);

    internal TechDbContext CreateTechContext() => new(new DbContextOptionsBuilder<TechDbContext>()
        .UseSqlite(connection)
        .AddInterceptors(counter)
        .Options);

    internal StudySessionsDbContext CreateStudySessionsContext() => new(new DbContextOptionsBuilder<StudySessionsDbContext>()
        .UseSqlite(connection)
        .AddInterceptors(counter)
        .Options);

    internal RecurringPlansDbContext CreateRecurringPlansContext() => new(new DbContextOptionsBuilder<RecurringPlansDbContext>()
        .UseSqlite(connection)
        .AddInterceptors(counter)
        .Options);

    internal BudgetDbContext CreateBudgetContext() => new(new DbContextOptionsBuilder<BudgetDbContext>()
        .UseSqlite(connection)
        .AddInterceptors(counter)
        .Options);

    public void ResetQueryCount() => counter.Count = 0;

    public async ValueTask DisposeAsync() => await connection.DisposeAsync();

    private sealed class SelectQueryCounter : DbCommandInterceptor
    {
        public int Count { get; set; }

        public override ValueTask<InterceptionResult<DbDataReader>> ReaderExecutingAsync(
            DbCommand command, CommandEventData eventData, InterceptionResult<DbDataReader> result, CancellationToken cancellationToken = default)
        {
            if (command.CommandText.TrimStart().StartsWith("SELECT", StringComparison.OrdinalIgnoreCase))
                Count++;
            return base.ReaderExecutingAsync(command, eventData, result, cancellationToken);
        }
    }
}

using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Tech;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Infrastructure.Repositories;
using PersonalHub.Modules.Tech.Infrastructure.Persistence;
using PersonalHub.Modules.Tech.Infrastructure.Repositories;

namespace PersonalHub.Tests.Persistence;

/// <summary>
/// Builds the schema from the real migrations (not EnsureCreated), so columns the model no longer maps are present.
/// </summary>
public sealed class TechCatalogSqlServerTests : IAsyncLifetime
{
    private PersonalHubDbContext context = null!;
    private TechDbContext techContext = null!;

    public async Task InitializeAsync()
    {
        var connectionString = new SqlConnectionStringBuilder(SqlServerFactAttribute.ServerConnectionString)
        {
            InitialCatalog = $"PersonalHubTests_{Guid.NewGuid():N}"
        }.ConnectionString;
        context = new PersonalHubDbContext(
            new DbContextOptionsBuilder<PersonalHubDbContext>()
                .UseSqlServer(connectionString)
                .Options,
            [new TechModelConfiguration()]);
        await context.Database.MigrateAsync();
        techContext = new TechDbContext(
            new DbContextOptionsBuilder<TechDbContext>()
                .UseSqlServer(connectionString)
                .Options);
    }

    public async Task DisposeAsync()
    {
        await techContext.DisposeAsync();
        await context.Database.EnsureDeletedAsync();
        await context.DisposeAsync();
    }

    [SqlServerFact]
    public async Task AddTopicAndResourcePersistAfterAllMigrations()
    {
        var phase = TechPhase.Create(
            "phase_test",
            "01",
            "Temeller",
            "Başlangıç",
            1);
        techContext.TechPhases.Add(phase);
        await techContext.SaveChangesAsync();

        var repository = new SqlTechCurriculumRepository(techContext);
        var loadedPhase = await repository.GetByIdAsync("phase_test");

        Assert.NotNull(loadedPhase);

        var topic = TechTopic.Create(
            "topic_test",
            "phase_test",
            "Git",
            "dev",
            1);
        loadedPhase.AddTopic(topic);

        var resource = TechResource.Create(
            Guid.CreateVersion7(),
            "topic_test",
            "Pro Git",
            "https://git-scm.com/book",
            ResourceType.Book,
            new DateTime(2026, 11, 5, 12, 0, 0, DateTimeKind.Utc));
        loadedPhase.AddResource(topic.Id, resource);

        await techContext.SaveChangesAsync();

        techContext.ChangeTracker.Clear();

        var persistedTopic = await techContext.TechTopics
            .Include(item => item.Resources)
            .SingleAsync(item => item.Id == "topic_test");

        Assert.Equal("Pro Git", Assert.Single(persistedTopic.Resources).Title);
    }

    [SqlServerFact]
    public async Task MigratedSchemaHasNoRequiredColumnsTheModelCannotFill()
    {
        var mappedColumns = context.Model.GetEntityTypes()
            .Where(entityType => entityType.GetTableName() is not null)
            .SelectMany(entityType => entityType.GetProperties().Select(property => (
                Table: entityType.GetTableName()!,
                Column: property.GetColumnName())))
            .ToHashSet();

        var requiredColumns = await context.Database.SqlQueryRaw<RequiredColumn>(
            """
            SELECT TABLE_NAME AS [Table], COLUMN_NAME AS [Column]
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE IS_NULLABLE = 'NO' AND COLUMN_DEFAULT IS NULL AND TABLE_NAME <> '__EFMigrationsHistory'
            """).ToListAsync();

        var unmapped = requiredColumns
            .Where(column => !mappedColumns.Contains((column.Table, column.Column)))
            .Select(column => $"{column.Table}.{column.Column}");

        Assert.Empty(unmapped);
    }

    private sealed record RequiredColumn(string Table, string Column);
}

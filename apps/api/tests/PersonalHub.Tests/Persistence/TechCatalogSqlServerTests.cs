using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Tech;
using PersonalHub.Modules.Tech.Infrastructure.Persistence;
using PersonalHub.Modules.Tech.Infrastructure.Repositories;

namespace PersonalHub.Tests.Persistence;

/// <summary>
/// Verifies persistence and schema compatibility for Tech module.
/// </summary>
public sealed class TechCatalogSqlServerTests : IAsyncLifetime
{
    private TechDbContext techContext = null!;

    public async Task InitializeAsync()
    {
        var connectionString = new SqlConnectionStringBuilder(SqlServerFactAttribute.ServerConnectionString)
        {
            InitialCatalog = $"PersonalHubTests_{Guid.NewGuid():N}"
        }.ConnectionString;
        techContext = new TechDbContext(
            new DbContextOptionsBuilder<TechDbContext>()
                .UseSqlServer(connectionString)
                .Options);
        await techContext.Database.EnsureCreatedAsync();
    }

    public async Task DisposeAsync()
    {
        await techContext.Database.EnsureDeletedAsync();
        await techContext.DisposeAsync();
    }

    [SqlServerFact]
    public async Task AddTopicAndResourcePersistAfterAllMigrations()
    {
        var phaseId = TechPhaseId.New();
        var phase = TechPhase.Create(
            phaseId,
            "01",
            "Temeller",
            "Başlangıç",
            1);
        techContext.TechPhases.Add(phase);
        await techContext.SaveChangesAsync();

        var repository = new SqlTechCurriculumRepository(techContext);
        var loadedPhase = await repository.GetByIdAsync(phaseId);

        Assert.NotNull(loadedPhase);

        var topicId = TechTopicId.New();
        var topic = TechTopic.Create(
            topicId,
            phaseId,
            "Git",
            "dev",
            1);
        loadedPhase.AddTopic(topic);

        var resource = TechResource.Create(
            TechResourceId.New(),
            topicId,
            "Pro Git",
            "https://git-scm.com/book",
            ResourceType.Book,
            new DateTime(2026, 11, 5, 12, 0, 0, DateTimeKind.Utc));
        loadedPhase.AddResource(topic.Id, resource);

        await techContext.SaveChangesAsync();

        techContext.ChangeTracker.Clear();

        var persistedTopic = await techContext.TechTopics
            .Include(item => item.Resources)
            .SingleAsync(item => item.Id == topicId);

        Assert.Equal("Pro Git", Assert.Single(persistedTopic.Resources).Title);
    }

    [SqlServerFact]
    public async Task MigratedSchemaHasNoRequiredColumnsTheModelCannotFill()
    {
        var mappedColumns = techContext.Model.GetEntityTypes()
            .Where(entityType => entityType.GetTableName() is not null)
            .SelectMany(entityType => entityType.GetProperties().Select(property => (
                Table: entityType.GetTableName()!,
                Column: property.GetColumnName())))
            .ToHashSet();

        var requiredColumns = await techContext.Database.SqlQueryRaw<RequiredColumn>(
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

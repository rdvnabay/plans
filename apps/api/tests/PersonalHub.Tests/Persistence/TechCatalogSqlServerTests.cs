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
    }

    public async Task DisposeAsync()
    {
        await context.Database.EnsureDeletedAsync();
        await context.DisposeAsync();
    }

    [SqlServerFact]
    public async Task AddTopicAndResourcePersistAfterAllMigrations()
    {
        context.TechPhases.Add(new TechPhase { Id = "phase_test", PhaseNumber = "01", Title = "Temeller", Subtitle = "Başlangıç", Order = 1 });
        await context.SaveChangesAsync();
        var repository = new SqlTechRepository(context);

        var phase = await repository.GetPhaseWithTopicsAsync("phase_test");
        Assert.NotNull(phase);
        var topicToAdd = new TechTopic { Id = "topic_test", Title = "Git", Tag = "dev", Order = 1 };
        phase.AddTopic(topicToAdd);
        var resource = new TechResource { TopicId = "topic_test", Title = "Pro Git", Url = "https://git-scm.com/book" };
        topicToAdd.AddResource(resource);
        repository.AddResource(resource);
        await context.SaveChangesAsync();

        context.ChangeTracker.Clear();
        var topic = await context.TechTopics.Include(item => item.Resources).SingleAsync(item => item.Id == "topic_test");
        Assert.Equal("Pro Git", Assert.Single(topic.Resources).Title);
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

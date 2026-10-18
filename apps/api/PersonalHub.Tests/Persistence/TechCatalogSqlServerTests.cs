using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using PersonalHub.Infrastructure.Data;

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
        context = new PersonalHubDbContext(new DbContextOptionsBuilder<PersonalHubDbContext>()
            .UseSqlServer(connectionString)
            .Options);
        await context.Database.MigrateAsync();
    }

    public async Task DisposeAsync()
    {
        await context.Database.EnsureDeletedAsync();
        await context.DisposeAsync();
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

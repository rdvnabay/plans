using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Modules.Health.Infrastructure.Persistence;

#nullable disable
#pragma warning disable MA0048

namespace PersonalHub.Modules.Health.Infrastructure.Persistence.Migrations;

[DbContext(typeof(HealthDbContext))]
[Migration("20261106220000_MoveHealthToHealthSchema")]
public sealed class MoveHealthToHealthSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "health");

        migrationBuilder.Sql("""
            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'DailyStepCounts')
               AND EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'HealthSettings')
               AND EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'WeightMeasurements')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'health' AND t.name = 'DailyStepCounts')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'health' AND t.name = 'HealthSettings')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'health' AND t.name = 'WeightMeasurements')
            BEGIN
                ALTER SCHEMA [health] TRANSFER [dbo].[DailyStepCounts];
                ALTER SCHEMA [health] TRANSFER [dbo].[HealthSettings];
                ALTER SCHEMA [health] TRANSFER [dbo].[WeightMeasurements];
            END
            ELSE IF NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'health' AND t.name = 'DailyStepCounts')
               OR NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'health' AND t.name = 'HealthSettings')
               OR NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'health' AND t.name = 'WeightMeasurements')
            BEGIN
                THROW 50001, 'Source tables in dbo do not exist or target tables in health are missing unexpectedly.', 1;
            END
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "dbo");

        migrationBuilder.Sql("""
            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'health' AND t.name = 'WeightMeasurements')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'WeightMeasurements')
            BEGIN
                ALTER SCHEMA [dbo] TRANSFER [health].[WeightMeasurements];
            END

            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'health' AND t.name = 'HealthSettings')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'HealthSettings')
            BEGIN
                ALTER SCHEMA [dbo] TRANSFER [health].[HealthSettings];
            END

            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'health' AND t.name = 'DailyStepCounts')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'DailyStepCounts')
            BEGIN
                ALTER SCHEMA [dbo] TRANSFER [health].[DailyStepCounts];
            END
            """);
    }
}

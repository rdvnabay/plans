using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence;

#nullable disable
#pragma warning disable MA0048

namespace PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence.Migrations;

[DbContext(typeof(DailyTimelineDbContext))]
[Migration("20261106211000_MoveDailyTimelineToDailyTimelineSchema")]
public sealed class MoveDailyTimelineToDailyTimelineSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "daily_timeline");

        migrationBuilder.Sql("""
            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'DailyTimelineDays')
               AND EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'DailyTimelineActivities')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'daily_timeline' AND t.name = 'DailyTimelineDays')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'daily_timeline' AND t.name = 'DailyTimelineActivities')
            BEGIN
                ALTER SCHEMA [daily_timeline] TRANSFER [dbo].[DailyTimelineDays];
                ALTER SCHEMA [daily_timeline] TRANSFER [dbo].[DailyTimelineActivities];
            END
            ELSE IF NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'daily_timeline' AND t.name = 'DailyTimelineDays')
               OR NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'daily_timeline' AND t.name = 'DailyTimelineActivities')
            BEGIN
                THROW 50001, 'Source tables in dbo do not exist or target tables in daily_timeline are missing unexpectedly.', 1;
            END
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "dbo");

        migrationBuilder.Sql("""
            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'daily_timeline' AND t.name = 'DailyTimelineActivities')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'DailyTimelineActivities')
            BEGIN
                ALTER SCHEMA [dbo] TRANSFER [daily_timeline].[DailyTimelineActivities];
            END

            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'daily_timeline' AND t.name = 'DailyTimelineDays')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'DailyTimelineDays')
            BEGIN
                ALTER SCHEMA [dbo] TRANSFER [daily_timeline].[DailyTimelineDays];
            END
            """);
    }
}

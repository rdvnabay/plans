using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence;

#nullable disable

namespace PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence.Migrations;

[DbContext(typeof(DailyTimelineDbContext))]
[Migration("20261106190000_MoveDailyTimelineToModuleSchema")]
public partial class MoveDailyTimelineToModuleSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "daily_timeline");

        migrationBuilder.Sql("""
            IF OBJECT_ID(N'[dbo].[DailyTimelineDays]', N'U') IS NULL
                OR OBJECT_ID(N'[dbo].[DailyTimelineActivities]', N'U') IS NULL
            BEGIN
                THROW 51000, 'Cannot move DailyTimeline tables: one or more source tables are missing from dbo.', 1;
            END;

            IF OBJECT_ID(N'[daily_timeline].[DailyTimelineDays]', N'U') IS NOT NULL
                OR OBJECT_ID(N'[daily_timeline].[DailyTimelineActivities]', N'U') IS NOT NULL
            BEGIN
                THROW 51001, 'Cannot move DailyTimeline tables: one or more target tables already exist in daily_timeline.', 1;
            END;

            ALTER SCHEMA [daily_timeline] TRANSFER [dbo].[DailyTimelineDays];
            ALTER SCHEMA [daily_timeline] TRANSFER [dbo].[DailyTimelineActivities];
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            IF OBJECT_ID(N'[daily_timeline].[DailyTimelineDays]', N'U') IS NULL
                OR OBJECT_ID(N'[daily_timeline].[DailyTimelineActivities]', N'U') IS NULL
            BEGIN
                THROW 51002, 'Cannot roll back DailyTimeline tables: one or more source tables are missing from daily_timeline.', 1;
            END;

            IF OBJECT_ID(N'[dbo].[DailyTimelineDays]', N'U') IS NOT NULL
                OR OBJECT_ID(N'[dbo].[DailyTimelineActivities]', N'U') IS NOT NULL
            BEGIN
                THROW 51003, 'Cannot roll back DailyTimeline tables: one or more target tables already exist in dbo.', 1;
            END;

            ALTER SCHEMA [dbo] TRANSFER [daily_timeline].[DailyTimelineDays];
            ALTER SCHEMA [dbo] TRANSFER [daily_timeline].[DailyTimelineActivities];
            """);
    }
}

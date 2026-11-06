using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Infrastructure.Data;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations;

[DbContext(typeof(PersonalHubDbContext))]
[Migration("20261106180000_MoveIslamToIslamSchema")]
public sealed class MoveIslamToIslamSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "islam");

        migrationBuilder.Sql("ALTER SCHEMA [islam] TRANSFER [dbo].[IslamCategories];");
        migrationBuilder.Sql("ALTER SCHEMA [islam] TRANSFER [dbo].[IslamTopics];");
        migrationBuilder.Sql("ALTER SCHEMA [islam] TRANSFER [dbo].[IslamStudyNotes];");
        migrationBuilder.Sql("ALTER SCHEMA [islam] TRANSFER [dbo].[PrayerTrackingDays];");
        migrationBuilder.Sql("ALTER SCHEMA [islam] TRANSFER [dbo].[QuranJuzCompletions];");
        migrationBuilder.Sql("ALTER SCHEMA [islam] TRANSFER [dbo].[QuranReadingProgressDays];");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [islam].[QuranReadingProgressDays];");
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [islam].[QuranJuzCompletions];");
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [islam].[PrayerTrackingDays];");
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [islam].[IslamStudyNotes];");
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [islam].[IslamTopics];");
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [islam].[IslamCategories];");
    }
}

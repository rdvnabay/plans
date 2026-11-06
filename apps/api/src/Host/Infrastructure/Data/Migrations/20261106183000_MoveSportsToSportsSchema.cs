using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Infrastructure.Data;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations;

[DbContext(typeof(PersonalHubDbContext))]
[Migration("20261106183000_MoveSportsToSportsSchema")]
public sealed class MoveSportsToSportsSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "sports");

        migrationBuilder.Sql("ALTER SCHEMA [sports] TRANSFER [dbo].[PersonalRecords];");
        migrationBuilder.Sql("ALTER SCHEMA [sports] TRANSFER [dbo].[SportSessions];");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [sports].[SportSessions];");
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [sports].[PersonalRecords];");
    }
}

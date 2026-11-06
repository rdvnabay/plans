using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Infrastructure.Data;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations;

[DbContext(typeof(PersonalHubDbContext))]
[Migration("20261106194000_MoveStudySessionsToStudySessionsSchema")]
public sealed class MoveStudySessionsToStudySessionsSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "studysessions");

        migrationBuilder.Sql("ALTER SCHEMA [studysessions] TRANSFER [dbo].[StudySessions];");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [studysessions].[StudySessions];");
    }
}

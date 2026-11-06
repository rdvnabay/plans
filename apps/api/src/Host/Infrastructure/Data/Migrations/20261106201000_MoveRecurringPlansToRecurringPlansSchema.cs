using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Infrastructure.Data;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations;

[DbContext(typeof(PersonalHubDbContext))]
[Migration("20261106201000_MoveRecurringPlansToRecurringPlansSchema")]
public sealed class MoveRecurringPlansToRecurringPlansSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "recurringplans");

        migrationBuilder.Sql("ALTER SCHEMA [recurringplans] TRANSFER [dbo].[RecurringPlans];");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [recurringplans].[RecurringPlans];");
    }
}

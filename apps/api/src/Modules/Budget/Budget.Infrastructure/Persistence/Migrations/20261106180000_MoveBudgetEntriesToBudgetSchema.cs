using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Modules.Budget.Infrastructure.Persistence;

#nullable disable

namespace PersonalHub.Modules.Budget.Infrastructure.Persistence.Migrations;

[DbContext(typeof(BudgetDbContext))]
[Migration("20261106180000_MoveBudgetEntriesToBudgetSchema")]
public partial class MoveBudgetEntriesToBudgetSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "budget");

        migrationBuilder.Sql("""
            IF OBJECT_ID(N'[dbo].[BudgetEntries]', N'U') IS NULL
            BEGIN
                THROW 51000, 'Cannot move BudgetEntries: source table dbo.BudgetEntries does not exist.', 1;
            END;

            IF OBJECT_ID(N'[budget].[BudgetEntries]', N'U') IS NOT NULL
            BEGIN
                THROW 51001, 'Cannot move BudgetEntries: target table budget.BudgetEntries already exists.', 1;
            END;

            ALTER SCHEMA [budget] TRANSFER [dbo].[BudgetEntries];
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            IF OBJECT_ID(N'[budget].[BudgetEntries]', N'U') IS NULL
            BEGIN
                THROW 51002, 'Cannot roll back BudgetEntries: source table budget.BudgetEntries does not exist.', 1;
            END;

            IF OBJECT_ID(N'[dbo].[BudgetEntries]', N'U') IS NOT NULL
            BEGIN
                THROW 51003, 'Cannot roll back BudgetEntries: target table dbo.BudgetEntries already exists.', 1;
            END;

            ALTER SCHEMA [dbo] TRANSFER [budget].[BudgetEntries];
            """);
    }
}

using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Modules.Budget.Infrastructure.Persistence;

#nullable disable
#pragma warning disable MA0048

namespace PersonalHub.Modules.Budget.Infrastructure.Persistence.Migrations;

[DbContext(typeof(BudgetDbContext))]
[Migration("20261106203500_MoveBudgetEntriesToBudgetSchema")]
public sealed class MoveBudgetEntriesToBudgetSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "budget");

        migrationBuilder.Sql("""
            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'BudgetEntries')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'budget' AND t.name = 'BudgetEntries')
            BEGIN
                ALTER SCHEMA [budget] TRANSFER [dbo].[BudgetEntries];
            END
            ELSE IF NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'budget' AND t.name = 'BudgetEntries')
            BEGIN
                THROW 50001, 'Source table dbo.BudgetEntries does not exist and target budget.BudgetEntries does not exist.', 1;
            END
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "dbo");

        migrationBuilder.Sql("""
            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'budget' AND t.name = 'BudgetEntries')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'BudgetEntries')
            BEGIN
                ALTER SCHEMA [dbo] TRANSFER [budget].[BudgetEntries];
            END
            """);
    }
}

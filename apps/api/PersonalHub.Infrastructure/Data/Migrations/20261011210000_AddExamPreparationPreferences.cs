using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Data.Migrations;

[DbContext(typeof(PersonalHubDbContext))]
[Migration("20261011210000_AddExamPreparationPreferences")]
public sealed class AddExamPreparationPreferences : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<DateOnly>(
            name: "ExamDate",
            table: "Users",
            type: "date",
            nullable: true);

        migrationBuilder.AddColumn<decimal>(
            name: "ExamTargetNet",
            table: "Users",
            type: "decimal(6,2)",
            precision: 6,
            scale: 2,
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "ExamType",
            table: "Users",
            type: "nvarchar(10)",
            maxLength: 10,
            nullable: false,
            defaultValue: "tyt");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "ExamDate", table: "Users");
        migrationBuilder.DropColumn(name: "ExamTargetNet", table: "Users");
        migrationBuilder.DropColumn(name: "ExamType", table: "Users");
    }
}

using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Modules.RecurringPlans.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "recurring_plans");

            migrationBuilder.CreateTable(
                name: "RecurringPlans",
                schema: "recurring_plans",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Title = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    Type = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Start = table.Column<TimeOnly>(type: "time", nullable: true),
                    End = table.Column<TimeOnly>(type: "time", nullable: true),
                    Note = table.Column<string>(type: "nvarchar(180)", maxLength: 180, nullable: true),
                    LinkedBookId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    LinkedBookTitle = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: true),
                    SourceRecordId = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    SourceModuleKey = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: true),
                    SourceLabel = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: true),
                    ExamType = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    TargetUnit = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    TargetValue = table.Column<int>(type: "int", nullable: true),
                    Category = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: true),
                    WeekdayMask = table.Column<int>(type: "int", nullable: false),
                    StartDate = table.Column<DateOnly>(type: "date", nullable: false),
                    EndDate = table.Column<DateOnly>(type: "date", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RecurringPlans", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_RecurringPlans_UserId_StartDate_EndDate",
                schema: "recurring_plans",
                table: "RecurringPlans",
                columns: new[] { "UserId", "StartDate", "EndDate" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "RecurringPlans",
                schema: "recurring_plans");
        }
    }
}

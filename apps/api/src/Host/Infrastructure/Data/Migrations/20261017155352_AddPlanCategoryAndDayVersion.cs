using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddPlanCategoryAndDayVersion : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Category",
                table: "RecurringPlans",
                type: "nvarchar(60)",
                maxLength: 60,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Version",
                table: "DailyTimelineDays",
                type: "int",
                nullable: false,
                // Var olan günler 1 ile başlar; 0 "kayıt yok" anlamına gelir (istemci çakışma denetimi).
                defaultValue: 1);

            migrationBuilder.AddColumn<string>(
                name: "Category",
                table: "DailyTimelineActivities",
                type: "nvarchar(60)",
                maxLength: 60,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Category",
                table: "RecurringPlans");

            migrationBuilder.DropColumn(
                name: "Version",
                table: "DailyTimelineDays");

            migrationBuilder.DropColumn(
                name: "Category",
                table: "DailyTimelineActivities");
        }
    }
}

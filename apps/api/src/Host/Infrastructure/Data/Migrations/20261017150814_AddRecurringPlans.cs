using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddRecurringPlans : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "HandledRecurringPlanIds",
                table: "DailyTimelineDays",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "[]");

            migrationBuilder.AlterColumn<TimeOnly>(
                name: "Start",
                table: "DailyTimelineActivities",
                type: "time",
                nullable: true,
                oldClrType: typeof(TimeOnly),
                oldType: "time");

            migrationBuilder.AlterColumn<TimeOnly>(
                name: "End",
                table: "DailyTimelineActivities",
                type: "time",
                nullable: true,
                oldClrType: typeof(TimeOnly),
                oldType: "time");

            migrationBuilder.AddColumn<string>(
                name: "ExamType",
                table: "DailyTimelineActivities",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "RecurringPlanId",
                table: "DailyTimelineActivities",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SourceLabel",
                table: "DailyTimelineActivities",
                type: "nvarchar(250)",
                maxLength: 250,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TargetUnit",
                table: "DailyTimelineActivities",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "TargetValue",
                table: "DailyTimelineActivities",
                type: "int",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "RecurringPlans",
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
                name: "IX_DailyTimelineActivities_RecurringPlanId",
                table: "DailyTimelineActivities",
                column: "RecurringPlanId");

            migrationBuilder.CreateIndex(
                name: "IX_RecurringPlans_UserId_StartDate_EndDate",
                table: "RecurringPlans",
                columns: new[] { "UserId", "StartDate", "EndDate" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "RecurringPlans");

            migrationBuilder.DropIndex(
                name: "IX_DailyTimelineActivities_RecurringPlanId",
                table: "DailyTimelineActivities");

            migrationBuilder.DropColumn(
                name: "HandledRecurringPlanIds",
                table: "DailyTimelineDays");

            migrationBuilder.DropColumn(
                name: "ExamType",
                table: "DailyTimelineActivities");

            migrationBuilder.DropColumn(
                name: "RecurringPlanId",
                table: "DailyTimelineActivities");

            migrationBuilder.DropColumn(
                name: "SourceLabel",
                table: "DailyTimelineActivities");

            migrationBuilder.DropColumn(
                name: "TargetUnit",
                table: "DailyTimelineActivities");

            migrationBuilder.DropColumn(
                name: "TargetValue",
                table: "DailyTimelineActivities");

            migrationBuilder.AlterColumn<TimeOnly>(
                name: "Start",
                table: "DailyTimelineActivities",
                type: "time",
                nullable: false,
                defaultValue: new TimeOnly(0, 0, 0),
                oldClrType: typeof(TimeOnly),
                oldType: "time",
                oldNullable: true);

            migrationBuilder.AlterColumn<TimeOnly>(
                name: "End",
                table: "DailyTimelineActivities",
                type: "time",
                nullable: false,
                defaultValue: new TimeOnly(0, 0, 0),
                oldClrType: typeof(TimeOnly),
                oldType: "time",
                oldNullable: true);
        }
    }
}

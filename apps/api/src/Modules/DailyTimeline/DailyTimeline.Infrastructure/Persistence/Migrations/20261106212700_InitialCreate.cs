using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Modules.DailyTimeline.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "daily_timeline");

            migrationBuilder.CreateTable(
                name: "DailyTimelineDays",
                schema: "daily_timeline",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Date = table.Column<DateOnly>(type: "date", nullable: false),
                    WakeTime = table.Column<TimeOnly>(type: "time", nullable: false),
                    SleepTime = table.Column<TimeOnly>(type: "time", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Version = table.Column<int>(type: "int", nullable: false),
                    HandledRecurringPlanIds = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    StartedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    ClosedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Mood = table.Column<int>(type: "int", nullable: true),
                    Note = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DailyTimelineDays", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "DailyTimelineActivities",
                schema: "daily_timeline",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DayId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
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
                    Status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    PagesRead = table.Column<int>(type: "int", nullable: true),
                    RecurringPlanId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DailyTimelineActivities", x => x.Id);
                    table.ForeignKey(
                        name: "FK_DailyTimelineActivities_DailyTimelineDays_DayId",
                        column: x => x.DayId,
                        principalSchema: "daily_timeline",
                        principalTable: "DailyTimelineDays",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_DailyTimelineActivities_DayId",
                schema: "daily_timeline",
                table: "DailyTimelineActivities",
                column: "DayId");

            migrationBuilder.CreateIndex(
                name: "IX_DailyTimelineActivities_RecurringPlanId",
                schema: "daily_timeline",
                table: "DailyTimelineActivities",
                column: "RecurringPlanId");

            migrationBuilder.CreateIndex(
                name: "IX_DailyTimelineDays_UserId_Date",
                schema: "daily_timeline",
                table: "DailyTimelineDays",
                columns: new[] { "UserId", "Date" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "DailyTimelineActivities",
                schema: "daily_timeline");

            migrationBuilder.DropTable(
                name: "DailyTimelineDays",
                schema: "daily_timeline");
        }
    }
}

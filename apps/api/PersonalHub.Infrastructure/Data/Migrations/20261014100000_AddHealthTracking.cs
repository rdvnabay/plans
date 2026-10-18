using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Data.Migrations;

[DbContext(typeof(PersonalHubDbContext))]
[Migration("20261014100000_AddHealthTracking")]
public partial class AddHealthTracking : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable("DailyStepCounts", table => new
        {
            Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
            UserId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
            Date = table.Column<DateOnly>(type: "date", nullable: false),
            Steps = table.Column<int>(type: "int", nullable: false)
        }, constraints: table => table.PrimaryKey("PK_DailyStepCounts", x => x.Id));
        migrationBuilder.CreateTable("WeightMeasurements", table => new
        {
            Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
            UserId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
            MeasuredAt = table.Column<DateTime>(type: "datetime2", nullable: false),
            WeightKg = table.Column<decimal>(type: "decimal(5,2)", precision: 5, scale: 2, nullable: false),
            Note = table.Column<string>(type: "nvarchar(240)", maxLength: 240, nullable: true)
        }, constraints: table => table.PrimaryKey("PK_WeightMeasurements", x => x.Id));
        migrationBuilder.CreateTable("HealthSettings", table => new
        {
            Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
            UserId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
            StepGoal = table.Column<int>(type: "int", nullable: false, defaultValue: 8000)
        }, constraints: table => table.PrimaryKey("PK_HealthSettings", x => x.Id));
        migrationBuilder.CreateIndex("IX_DailyStepCounts_UserId_Date", "DailyStepCounts", new[] { "UserId", "Date" }, unique: true);
        migrationBuilder.CreateIndex("IX_WeightMeasurements_UserId_MeasuredAt", "WeightMeasurements", new[] { "UserId", "MeasuredAt" });
        migrationBuilder.CreateIndex("IX_HealthSettings_UserId", "HealthSettings", "UserId", unique: true);
    }
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable("DailyStepCounts");
        migrationBuilder.DropTable("WeightMeasurements");
        migrationBuilder.DropTable("HealthSettings");
    }
}

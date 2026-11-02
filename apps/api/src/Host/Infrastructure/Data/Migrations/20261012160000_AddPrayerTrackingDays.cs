using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Data.Migrations;

[DbContext(typeof(PersonalHubDbContext))]
[Migration("20261012160000_AddPrayerTrackingDays")]
public sealed class AddPrayerTrackingDays : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "PrayerTrackingDays",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                UserId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                Date = table.Column<DateOnly>(type: "date", nullable: false),
                FajrSunnahBefore = table.Column<bool>(type: "bit", nullable: false),
                FajrFard = table.Column<bool>(type: "bit", nullable: false),
                DhuhrSunnahBefore = table.Column<bool>(type: "bit", nullable: false),
                DhuhrFard = table.Column<bool>(type: "bit", nullable: false),
                DhuhrSunnahAfter = table.Column<bool>(type: "bit", nullable: false),
                AsrSunnahBefore = table.Column<bool>(type: "bit", nullable: false),
                AsrFard = table.Column<bool>(type: "bit", nullable: false),
                MaghribFard = table.Column<bool>(type: "bit", nullable: false),
                MaghribSunnahAfter = table.Column<bool>(type: "bit", nullable: false),
                IshaSunnahBefore = table.Column<bool>(type: "bit", nullable: false),
                IshaFard = table.Column<bool>(type: "bit", nullable: false),
                IshaSunnahAfter = table.Column<bool>(type: "bit", nullable: false),
                IshaWitr = table.Column<bool>(type: "bit", nullable: false),
                UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
            },
            constraints: table => table.PrimaryKey("PK_PrayerTrackingDays", x => x.Id));

        migrationBuilder.CreateIndex(
            name: "IX_PrayerTrackingDays_UserId_Date",
            table: "PrayerTrackingDays",
            columns: new[] { "UserId", "Date" },
            unique: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder) =>
        migrationBuilder.DropTable(name: "PrayerTrackingDays");
}

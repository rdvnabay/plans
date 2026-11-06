using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "islam");

            migrationBuilder.CreateTable(
                name: "IslamCategories",
                schema: "islam",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Name = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    Icon = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Color = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_IslamCategories", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "IslamStudyNotes",
                schema: "islam",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    TopicId = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Content = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ReferenceSource = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_IslamStudyNotes", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "PrayerTrackingDays",
                schema: "islam",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Date = table.Column<DateOnly>(type: "date", nullable: false),
                    FajrSunnahBefore = table.Column<bool>(type: "bit", nullable: false),
                    FajrFard = table.Column<bool>(type: "bit", nullable: false),
                    DhuhrSunnahBefore = table.Column<bool>(type: "bit", nullable: false),
                    DhuhrSunnahAfter = table.Column<bool>(type: "bit", nullable: false),
                    DhuhrFard = table.Column<bool>(type: "bit", nullable: false),
                    AsrSunnahBefore = table.Column<bool>(type: "bit", nullable: false),
                    AsrFard = table.Column<bool>(type: "bit", nullable: false),
                    MaghribSunnahAfter = table.Column<bool>(type: "bit", nullable: false),
                    MaghribFard = table.Column<bool>(type: "bit", nullable: false),
                    IshaSunnahBefore = table.Column<bool>(type: "bit", nullable: false),
                    IshaSunnahAfter = table.Column<bool>(type: "bit", nullable: false),
                    IshaWitr = table.Column<bool>(type: "bit", nullable: false),
                    IshaFard = table.Column<bool>(type: "bit", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PrayerTrackingDays", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "QuranJuzCompletions",
                schema: "islam",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    KhatmNumber = table.Column<int>(type: "int", nullable: false),
                    JuzNumber = table.Column<int>(type: "int", nullable: false),
                    CompletedOn = table.Column<DateOnly>(type: "date", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_QuranJuzCompletions", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "QuranReadingProgressDays",
                schema: "islam",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    KhatmNumber = table.Column<int>(type: "int", nullable: false),
                    Date = table.Column<DateOnly>(type: "date", nullable: false),
                    StartPage = table.Column<int>(type: "int", nullable: false),
                    LastPage = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_QuranReadingProgressDays", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "IslamTopics",
                schema: "islam",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    CategoryId = table.Column<string>(type: "nvarchar(100)", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Order = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_IslamTopics", x => x.Id);
                    table.ForeignKey(
                        name: "FK_IslamTopics_IslamCategories_CategoryId",
                        column: x => x.CategoryId,
                        principalSchema: "islam",
                        principalTable: "IslamCategories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_IslamTopics_CategoryId",
                schema: "islam",
                table: "IslamTopics",
                column: "CategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_PrayerTrackingDays_UserId_Date",
                schema: "islam",
                table: "PrayerTrackingDays",
                columns: new[] { "UserId", "Date" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_QuranJuzCompletions_UserId_KhatmNumber_JuzNumber",
                schema: "islam",
                table: "QuranJuzCompletions",
                columns: new[] { "UserId", "KhatmNumber", "JuzNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_QuranReadingProgressDays_UserId_Date",
                schema: "islam",
                table: "QuranReadingProgressDays",
                columns: new[] { "UserId", "Date" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "IslamStudyNotes",
                schema: "islam");

            migrationBuilder.DropTable(
                name: "IslamTopics",
                schema: "islam");

            migrationBuilder.DropTable(
                name: "PrayerTrackingDays",
                schema: "islam");

            migrationBuilder.DropTable(
                name: "QuranJuzCompletions",
                schema: "islam");

            migrationBuilder.DropTable(
                name: "QuranReadingProgressDays",
                schema: "islam");

            migrationBuilder.DropTable(
                name: "IslamCategories",
                schema: "islam");
        }
    }
}

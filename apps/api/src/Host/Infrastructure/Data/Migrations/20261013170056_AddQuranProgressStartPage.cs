using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddQuranProgressStartPage : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "StartPage",
                table: "QuranReadingProgressDays",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.Sql("""
                WITH PageStarts AS
                (
                    SELECT Id,
                           CASE
                               WHEN LAG(LastPage, 1, 0) OVER (PARTITION BY UserId, KhatmNumber ORDER BY Date) < LastPage
                                   THEN LAG(LastPage, 1, 0) OVER (PARTITION BY UserId, KhatmNumber ORDER BY Date)
                               ELSE 0
                           END AS StartPage
                    FROM dbo.QuranReadingProgressDays
                )
                UPDATE readingDay
                SET StartPage = pageStart.StartPage
                FROM dbo.QuranReadingProgressDays AS readingDay
                INNER JOIN PageStarts AS pageStart ON pageStart.Id = readingDay.Id;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "StartPage",
                table: "QuranReadingProgressDays");
        }
    }
}

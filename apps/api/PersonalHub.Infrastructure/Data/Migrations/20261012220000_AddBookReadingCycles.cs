using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddBookReadingCycles : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "EndPage",
                table: "StudySessions",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "ReadingCycleNumber",
                table: "StudySessions",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "StartPage",
                table: "StudySessions",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "ReadingCycleNumber",
                table: "Books",
                type: "int",
                nullable: false,
                defaultValue: 1);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "EndPage",
                table: "StudySessions");

            migrationBuilder.DropColumn(
                name: "ReadingCycleNumber",
                table: "StudySessions");

            migrationBuilder.DropColumn(
                name: "StartPage",
                table: "StudySessions");

            migrationBuilder.DropColumn(
                name: "ReadingCycleNumber",
                table: "Books");
        }
    }
}

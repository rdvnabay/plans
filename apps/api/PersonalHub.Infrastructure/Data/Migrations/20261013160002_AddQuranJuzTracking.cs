using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddQuranJuzTracking : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "QuranJuzCompletions",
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

            migrationBuilder.CreateIndex(
                name: "IX_QuranJuzCompletions_UserId_KhatmNumber_JuzNumber",
                table: "QuranJuzCompletions",
                columns: new[] { "UserId", "KhatmNumber", "JuzNumber" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "QuranJuzCompletions");
        }
    }
}

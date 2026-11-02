using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddDayRituals : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "ClosedAt",
                table: "DailyTimelineDays",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Mood",
                table: "DailyTimelineDays",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Note",
                table: "DailyTimelineDays",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "StartedAt",
                table: "DailyTimelineDays",
                type: "datetime2",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ClosedAt",
                table: "DailyTimelineDays");

            migrationBuilder.DropColumn(
                name: "Mood",
                table: "DailyTimelineDays");

            migrationBuilder.DropColumn(
                name: "Note",
                table: "DailyTimelineDays");

            migrationBuilder.DropColumn(
                name: "StartedAt",
                table: "DailyTimelineDays");
        }
    }
}

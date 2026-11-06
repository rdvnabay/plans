using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Modules.StudySessions.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "study_sessions");

            migrationBuilder.CreateTable(
                name: "StudySessions",
                schema: "study_sessions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    ModuleType = table.Column<int>(type: "int", nullable: false),
                    SubjectId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    SubjectName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    DurationMinutes = table.Column<int>(type: "int", nullable: false),
                    CorrectCount = table.Column<int>(type: "int", nullable: true),
                    IncorrectCount = table.Column<int>(type: "int", nullable: true),
                    EmptyCount = table.Column<int>(type: "int", nullable: true),
                    TotalCount = table.Column<int>(type: "int", nullable: true),
                    StartPage = table.Column<int>(type: "int", nullable: true),
                    EndPage = table.Column<int>(type: "int", nullable: true),
                    ReadingCycleNumber = table.Column<int>(type: "int", nullable: true),
                    Notes = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    SourceRecordId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    PlanBlockId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StudySessions", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_StudySessions_UserId_CreatedAt",
                schema: "study_sessions",
                table: "StudySessions",
                columns: new[] { "UserId", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_StudySessions_UserId_ModuleType",
                schema: "study_sessions",
                table: "StudySessions",
                columns: new[] { "UserId", "ModuleType" });

            migrationBuilder.CreateIndex(
                name: "IX_StudySessions_UserId_ModuleType_CreatedAt",
                schema: "study_sessions",
                table: "StudySessions",
                columns: new[] { "UserId", "ModuleType", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_StudySessions_UserId_SourceRecordId",
                schema: "study_sessions",
                table: "StudySessions",
                columns: new[] { "UserId", "SourceRecordId" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "StudySessions",
                schema: "study_sessions");
        }
    }
}

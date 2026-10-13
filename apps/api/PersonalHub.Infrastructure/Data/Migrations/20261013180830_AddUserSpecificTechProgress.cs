using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddUserSpecificTechProgress : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Preserve the old administrator-wide values for audit/rollback purposes.
            // They are no longer mapped or used as personal progress.
            migrationBuilder.RenameColumn(
                name: "Status",
                table: "TechTopics",
                newName: "LegacySharedStatus");

            migrationBuilder.RenameColumn(
                name: "IsCompleted",
                table: "TechResources",
                newName: "LegacySharedIsCompleted");

            migrationBuilder.CreateTable(
                name: "TechResourceProgress",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    ResourceId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    IsCompleted = table.Column<bool>(type: "bit", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TechResourceProgress", x => x.Id);
                    table.ForeignKey(
                        name: "FK_TechResourceProgress_TechResources_ResourceId",
                        column: x => x.ResourceId,
                        principalTable: "TechResources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "TechTopicProgress",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    TopicId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TechTopicProgress", x => x.Id);
                    table.ForeignKey(
                        name: "FK_TechTopicProgress_TechTopics_TopicId",
                        column: x => x.TopicId,
                        principalTable: "TechTopics",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_TechResourceProgress_ResourceId",
                table: "TechResourceProgress",
                column: "ResourceId");

            migrationBuilder.CreateIndex(
                name: "IX_TechResourceProgress_UserId_ResourceId",
                table: "TechResourceProgress",
                columns: new[] { "UserId", "ResourceId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_TechTopicProgress_TopicId",
                table: "TechTopicProgress",
                column: "TopicId");

            migrationBuilder.CreateIndex(
                name: "IX_TechTopicProgress_UserId_TopicId",
                table: "TechTopicProgress",
                columns: new[] { "UserId", "TopicId" },
                unique: true);

            // Before account-specific progress existed, the development app had one shared demo user.
            // Attribute the legacy shared state to that user so their existing roadmap is preserved.
            migrationBuilder.Sql("""
                INSERT INTO dbo.TechTopicProgress (Id, UserId, TopicId, Status, UpdatedAt)
                SELECT NEWID(), N'demo_user', Id, LegacySharedStatus, SYSUTCDATETIME()
                FROM dbo.TechTopics
                WHERE LegacySharedStatus IN (1, 2, 3);

                INSERT INTO dbo.TechResourceProgress (Id, UserId, ResourceId, IsCompleted, UpdatedAt)
                SELECT NEWID(), N'demo_user', Id, 1, SYSUTCDATETIME()
                FROM dbo.TechResources
                WHERE LegacySharedIsCompleted = 1;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "TechResourceProgress");

            migrationBuilder.DropTable(
                name: "TechTopicProgress");

            migrationBuilder.RenameColumn(
                name: "LegacySharedStatus",
                table: "TechTopics",
                newName: "Status");

            migrationBuilder.RenameColumn(
                name: "LegacySharedIsCompleted",
                table: "TechResources",
                newName: "IsCompleted");
        }
    }
}

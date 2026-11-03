using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations
{
    /// <summary>
    /// Contract step for AddUserSpecificTechProgress: the renamed administrator-wide columns are unmapped,
    /// NOT NULL and have no default, so every TechTopic/TechResource insert failed. Progress is per user now.
    /// </summary>
    public partial class DropLegacyTechSharedColumns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "LegacySharedStatus",
                table: "TechTopics");

            migrationBuilder.DropColumn(
                name: "LegacySharedIsCompleted",
                table: "TechResources");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Values are not recoverable; defaults keep rows valid and inserts working after a rollback.
            migrationBuilder.AddColumn<int>(
                name: "LegacySharedStatus",
                table: "TechTopics",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<bool>(
                name: "LegacySharedIsCompleted",
                table: "TechResources",
                type: "bit",
                nullable: false,
                defaultValue: false);
        }
    }
}

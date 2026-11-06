using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "tech");

            migrationBuilder.CreateTable(
                name: "TechPhases",
                schema: "tech",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    PhaseNumber = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Subtitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Order = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TechPhases", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "TechPortfolioProjects",
                schema: "tech",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Title = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    RepoUrl = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    LiveUrl = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    TechStack = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TechPortfolioProjects", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "TechTopics",
                schema: "tech",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    PhaseId = table.Column<string>(type: "nvarchar(100)", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Tag = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Order = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TechTopics", x => x.Id);
                    table.ForeignKey(
                        name: "FK_TechTopics_TechPhases_PhaseId",
                        column: x => x.PhaseId,
                        principalSchema: "tech",
                        principalTable: "TechPhases",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "TechResources",
                schema: "tech",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    TopicId = table.Column<string>(type: "nvarchar(100)", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: false),
                    Url = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Type = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TechResources", x => x.Id);
                    table.ForeignKey(
                        name: "FK_TechResources_TechTopics_TopicId",
                        column: x => x.TopicId,
                        principalSchema: "tech",
                        principalTable: "TechTopics",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "TechTopicProgress",
                schema: "tech",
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
                        principalSchema: "tech",
                        principalTable: "TechTopics",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "TechResourceProgress",
                schema: "tech",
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
                        principalSchema: "tech",
                        principalTable: "TechResources",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_TechResourceProgress_ResourceId",
                schema: "tech",
                table: "TechResourceProgress",
                column: "ResourceId");

            migrationBuilder.CreateIndex(
                name: "IX_TechResourceProgress_UserId_ResourceId",
                schema: "tech",
                table: "TechResourceProgress",
                columns: new[] { "UserId", "ResourceId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_TechResources_TopicId",
                schema: "tech",
                table: "TechResources",
                column: "TopicId");

            migrationBuilder.CreateIndex(
                name: "IX_TechTopicProgress_TopicId",
                schema: "tech",
                table: "TechTopicProgress",
                column: "TopicId");

            migrationBuilder.CreateIndex(
                name: "IX_TechTopicProgress_UserId_TopicId",
                schema: "tech",
                table: "TechTopicProgress",
                columns: new[] { "UserId", "TopicId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_TechTopics_PhaseId",
                schema: "tech",
                table: "TechTopics",
                column: "PhaseId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "TechPortfolioProjects",
                schema: "tech");

            migrationBuilder.DropTable(
                name: "TechResourceProgress",
                schema: "tech");

            migrationBuilder.DropTable(
                name: "TechTopicProgress",
                schema: "tech");

            migrationBuilder.DropTable(
                name: "TechResources",
                schema: "tech");

            migrationBuilder.DropTable(
                name: "TechTopics",
                schema: "tech");

            migrationBuilder.DropTable(
                name: "TechPhases",
                schema: "tech");
        }
    }
}

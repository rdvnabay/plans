using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Infrastructure.Data;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations;

[DbContext(typeof(PersonalHubDbContext))]
[Migration("20261106185000_MoveTechToTechSchema")]
public sealed class MoveTechToTechSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "tech");

        migrationBuilder.Sql("ALTER SCHEMA [tech] TRANSFER [dbo].[TechPhases];");
        migrationBuilder.Sql("ALTER SCHEMA [tech] TRANSFER [dbo].[TechTopics];");
        migrationBuilder.Sql("ALTER SCHEMA [tech] TRANSFER [dbo].[TechResources];");
        migrationBuilder.Sql("ALTER SCHEMA [tech] TRANSFER [dbo].[TechTopicProgress];");
        migrationBuilder.Sql("ALTER SCHEMA [tech] TRANSFER [dbo].[TechResourceProgress];");
        migrationBuilder.Sql("ALTER SCHEMA [tech] TRANSFER [dbo].[TechPortfolioProjects];");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [tech].[TechPortfolioProjects];");
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [tech].[TechResourceProgress];");
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [tech].[TechTopicProgress];");
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [tech].[TechResources];");
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [tech].[TechTopics];");
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [tech].[TechPhases];");
    }
}

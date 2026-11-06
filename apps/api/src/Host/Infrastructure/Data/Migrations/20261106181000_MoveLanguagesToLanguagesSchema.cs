using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Infrastructure.Data;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations;

[DbContext(typeof(PersonalHubDbContext))]
[Migration("20261106181000_MoveLanguagesToLanguagesSchema")]
public sealed class MoveLanguagesToLanguagesSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "languages");

        migrationBuilder.Sql("ALTER SCHEMA [languages] TRANSFER [dbo].[LanguageProfiles];");
        migrationBuilder.Sql("ALTER SCHEMA [languages] TRANSFER [dbo].[VocabularyCards];");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [languages].[VocabularyCards];");
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [languages].[LanguageProfiles];");
    }
}

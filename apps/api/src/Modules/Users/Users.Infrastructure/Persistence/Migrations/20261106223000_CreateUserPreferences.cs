using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Modules.Users.Infrastructure.Persistence;

#nullable disable

namespace PersonalHub.Modules.Users.Infrastructure.Persistence.Migrations;

[DbContext(typeof(UsersDbContext))]
[Migration("20261106223000_CreateUserPreferences")]
public sealed class CreateUserPreferences : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "users");

        migrationBuilder.CreateTable(
            name: "UserPreferences",
            schema: "users",
            columns: table => new
            {
                UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                TimeZoneId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false, defaultValue: "Europe/Istanbul"),
                ExamType = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false, defaultValue: "tyt"),
                ExamTargetNet = table.Column<decimal>(type: "decimal(6,2)", precision: 6, scale: 2, nullable: true),
                ExamDate = table.Column<DateOnly>(type: "date", nullable: true),
                EnabledModuleKeysJson = table.Column<string>(type: "nvarchar(max)", nullable: true),
                RowVersion = table.Column<byte[]>(type: "rowversion", rowVersion: true, nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_UserPreferences", x => x.UserId);
            });

        migrationBuilder.Sql("""
            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'Users')
            BEGIN
                INSERT INTO [users].[UserPreferences] ([UserId], [TimeZoneId], [ExamType], [ExamTargetNet], [ExamDate], [EnabledModuleKeysJson])
                SELECT [Id], [TimeZoneId], [ExamType], [ExamTargetNet], [ExamDate], [EnabledModuleKeysJson]
                FROM [dbo].[Users] u
                WHERE NOT EXISTS (SELECT 1 FROM [users].[UserPreferences] p WHERE p.[UserId] = u.[Id]);
            END
            ELSE IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'auth' AND t.name = 'Users')
            BEGIN
                INSERT INTO [users].[UserPreferences] ([UserId], [TimeZoneId], [ExamType], [ExamTargetNet], [ExamDate], [EnabledModuleKeysJson])
                SELECT [Id], [TimeZoneId], [ExamType], [ExamTargetNet], [ExamDate], [EnabledModuleKeysJson]
                FROM [auth].[Users] u
                WHERE NOT EXISTS (SELECT 1 FROM [users].[UserPreferences] p WHERE p.[UserId] = u.[Id]);
            END
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "UserPreferences",
            schema: "users");
    }
}

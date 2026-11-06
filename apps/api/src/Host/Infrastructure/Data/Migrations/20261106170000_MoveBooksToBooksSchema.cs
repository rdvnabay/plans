using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Infrastructure.Data;

#nullable disable

namespace PersonalHub.Infrastructure.Data.Migrations;

[DbContext(typeof(PersonalHubDbContext))]
[Migration("20261106170000_MoveBooksToBooksSchema")]
public sealed class MoveBooksToBooksSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "books");

        migrationBuilder.Sql("""
            IF EXISTS
            (
                SELECT 1
                FROM [dbo].[BookNotes] AS note
                LEFT JOIN [dbo].[Books] AS book ON book.[Id] = note.[BookId]
                WHERE book.[Id] IS NULL
            )
            BEGIN
                THROW 51000, 'Cannot move Books tables: orphan BookNotes records exist.', 1;
            END;
            """);

        migrationBuilder.Sql("ALTER SCHEMA [books] TRANSFER [dbo].[Books];");
        migrationBuilder.Sql("ALTER SCHEMA [books] TRANSFER [dbo].[BookNotes];");

        migrationBuilder.AddForeignKey(
            name: "FK_BookNotes_Books_BookId",
            schema: "books",
            table: "BookNotes",
            column: "BookId",
            principalSchema: "books",
            principalTable: "Books",
            principalColumn: "Id",
            onDelete: ReferentialAction.Cascade);

        migrationBuilder.CreateIndex(
            name: "IX_BookNotes_BookId",
            schema: "books",
            table: "BookNotes",
            column: "BookId");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "IX_BookNotes_BookId",
            schema: "books",
            table: "BookNotes");

        migrationBuilder.DropForeignKey(
            name: "FK_BookNotes_Books_BookId",
            schema: "books",
            table: "BookNotes");

        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [books].[BookNotes];");
        migrationBuilder.Sql("ALTER SCHEMA [dbo] TRANSFER [books].[Books];");
    }
}

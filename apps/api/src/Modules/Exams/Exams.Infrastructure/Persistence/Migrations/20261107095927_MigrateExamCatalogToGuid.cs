using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class MigrateExamCatalogToGuid : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ExamTopics_ExamSubjects_ExamSubjectId",
                schema: "exams",
                table: "ExamTopics");

            migrationBuilder.DropIndex(
                name: "IX_ExamTopics_ExamSubjectId",
                schema: "exams",
                table: "ExamTopics");

            migrationBuilder.DropPrimaryKey(
                name: "PK_ExamTopics",
                schema: "exams",
                table: "ExamTopics");

            migrationBuilder.DropPrimaryKey(
                name: "PK_ExamSubjects",
                schema: "exams",
                table: "ExamSubjects");

            migrationBuilder.Sql("DELETE FROM [exams].[ExamTopics];");
            migrationBuilder.Sql("DELETE FROM [exams].[ExamSubjects];");
            migrationBuilder.Sql("UPDATE [exams].[MockExamResults] SET [TopicId] = NULL WHERE TRY_CAST([TopicId] AS uniqueidentifier) IS NULL;");
            migrationBuilder.Sql("DELETE FROM [exams].[MockExamResults] WHERE TRY_CAST([SubjectId] AS uniqueidentifier) IS NULL;");

            migrationBuilder.AlterColumn<Guid>(
                name: "TopicId",
                schema: "exams",
                table: "MockExamResults",
                type: "uniqueidentifier",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100,
                oldNullable: true);

            migrationBuilder.AlterColumn<Guid>(
                name: "SubjectId",
                schema: "exams",
                table: "MockExamResults",
                type: "uniqueidentifier",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<Guid>(
                name: "ExamSubjectId",
                schema: "exams",
                table: "ExamTopics",
                type: "uniqueidentifier",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldNullable: true);

            migrationBuilder.AlterColumn<Guid>(
                name: "Id",
                schema: "exams",
                table: "ExamTopics",
                type: "uniqueidentifier",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<Guid>(
                name: "Id",
                schema: "exams",
                table: "ExamSubjects",
                type: "uniqueidentifier",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AddPrimaryKey(
                name: "PK_ExamSubjects",
                schema: "exams",
                table: "ExamSubjects",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_ExamTopics",
                schema: "exams",
                table: "ExamTopics",
                column: "Id");

            migrationBuilder.CreateIndex(
                name: "IX_ExamTopics_ExamSubjectId",
                schema: "exams",
                table: "ExamTopics",
                column: "ExamSubjectId");

            migrationBuilder.AddForeignKey(
                name: "FK_ExamTopics_ExamSubjects_ExamSubjectId",
                schema: "exams",
                table: "ExamTopics",
                column: "ExamSubjectId",
                principalSchema: "exams",
                principalTable: "ExamSubjects",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ExamTopics_ExamSubjects_ExamSubjectId",
                schema: "exams",
                table: "ExamTopics");

            migrationBuilder.DropIndex(
                name: "IX_ExamTopics_ExamSubjectId",
                schema: "exams",
                table: "ExamTopics");

            migrationBuilder.DropPrimaryKey(
                name: "PK_ExamTopics",
                schema: "exams",
                table: "ExamTopics");

            migrationBuilder.DropPrimaryKey(
                name: "PK_ExamSubjects",
                schema: "exams",
                table: "ExamSubjects");

            migrationBuilder.AlterColumn<string>(
                name: "TopicId",
                schema: "exams",
                table: "MockExamResults",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "SubjectId",
                schema: "exams",
                table: "MockExamResults",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier");

            migrationBuilder.AlterColumn<string>(
                name: "ExamSubjectId",
                schema: "exams",
                table: "ExamTopics",
                type: "nvarchar(100)",
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Id",
                schema: "exams",
                table: "ExamTopics",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier");

            migrationBuilder.AlterColumn<string>(
                name: "Id",
                schema: "exams",
                table: "ExamSubjects",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier");

            migrationBuilder.AddPrimaryKey(
                name: "PK_ExamSubjects",
                schema: "exams",
                table: "ExamSubjects",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_ExamTopics",
                schema: "exams",
                table: "ExamTopics",
                column: "Id");

            migrationBuilder.CreateIndex(
                name: "IX_ExamTopics_ExamSubjectId",
                schema: "exams",
                table: "ExamTopics",
                column: "ExamSubjectId");

            migrationBuilder.AddForeignKey(
                name: "FK_ExamTopics_ExamSubjects_ExamSubjectId",
                schema: "exams",
                table: "ExamTopics",
                column: "ExamSubjectId",
                principalSchema: "exams",
                principalTable: "ExamSubjects",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}

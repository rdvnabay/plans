using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Modules.Exams.Infrastructure.Persistence;

#nullable disable
#pragma warning disable MA0048

namespace PersonalHub.Modules.Exams.Infrastructure.Persistence.Migrations;

[DbContext(typeof(ExamsDbContext))]
[Migration("20261106214000_MoveExamsToExamsSchema")]
public sealed class MoveExamsToExamsSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "exams");

        migrationBuilder.Sql("""
            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'ExamSubjects')
               AND EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'ExamTopics')
               AND EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'MockExams')
               AND EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'MockExamResults')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'exams' AND t.name = 'ExamSubjects')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'exams' AND t.name = 'ExamTopics')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'exams' AND t.name = 'MockExams')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'exams' AND t.name = 'MockExamResults')
            BEGIN
                ALTER SCHEMA [exams] TRANSFER [dbo].[ExamSubjects];
                ALTER SCHEMA [exams] TRANSFER [dbo].[ExamTopics];
                ALTER SCHEMA [exams] TRANSFER [dbo].[MockExams];
                ALTER SCHEMA [exams] TRANSFER [dbo].[MockExamResults];
            END
            ELSE IF NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'exams' AND t.name = 'ExamSubjects')
               OR NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'exams' AND t.name = 'ExamTopics')
               OR NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'exams' AND t.name = 'MockExams')
               OR NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'exams' AND t.name = 'MockExamResults')
            BEGIN
                THROW 50001, 'Source tables in dbo do not exist or target tables in exams are missing unexpectedly.', 1;
            END
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "dbo");

        migrationBuilder.Sql("""
            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'exams' AND t.name = 'MockExamResults')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'MockExamResults')
            BEGIN
                ALTER SCHEMA [dbo] TRANSFER [exams].[MockExamResults];
            END

            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'exams' AND t.name = 'MockExams')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'MockExams')
            BEGIN
                ALTER SCHEMA [dbo] TRANSFER [exams].[MockExams];
            END

            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'exams' AND t.name = 'ExamTopics')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'ExamTopics')
            BEGIN
                ALTER SCHEMA [dbo] TRANSFER [exams].[ExamTopics];
            END

            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'exams' AND t.name = 'ExamSubjects')
               AND NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'ExamSubjects')
            BEGIN
                ALTER SCHEMA [dbo] TRANSFER [exams].[ExamSubjects];
            END
            """);
    }
}

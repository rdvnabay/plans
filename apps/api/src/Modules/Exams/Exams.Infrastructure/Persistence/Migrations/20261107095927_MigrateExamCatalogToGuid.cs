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
            migrationBuilder.Sql(
                """
                -- 1. Bağımlı yabancı anahtar, indeks ve birincil anahtar kısıtlarını kaldır
                IF OBJECT_ID('exams.FK_ExamTopics_ExamSubjects_ExamSubjectId', 'F') IS NOT NULL
                    ALTER TABLE exams.ExamTopics DROP CONSTRAINT FK_ExamTopics_ExamSubjects_ExamSubjectId;

                IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_ExamTopics_ExamSubjectId' AND object_id = OBJECT_ID('exams.ExamTopics'))
                    DROP INDEX IX_ExamTopics_ExamSubjectId ON exams.ExamTopics;

                IF OBJECT_ID('exams.PK_ExamTopics', 'PK') IS NOT NULL
                    ALTER TABLE exams.ExamTopics DROP CONSTRAINT PK_ExamTopics;

                IF OBJECT_ID('exams.PK_ExamSubjects', 'PK') IS NOT NULL
                    ALTER TABLE exams.ExamSubjects DROP CONSTRAINT PK_ExamSubjects;

                -- 2. Yeni uniqueidentifier kolonlarını ekle
                ALTER TABLE exams.ExamSubjects ADD NewId UNIQUEIDENTIFIER NOT NULL CONSTRAINT DF_ExamSubjects_NewId DEFAULT NEWID();
                ALTER TABLE exams.ExamTopics ADD NewId UNIQUEIDENTIFIER NOT NULL CONSTRAINT DF_ExamTopics_NewId DEFAULT NEWID();
                ALTER TABLE exams.ExamTopics ADD NewExamSubjectId UNIQUEIDENTIFIER NULL;
                ALTER TABLE exams.MockExamResults ADD NewSubjectId UNIQUEIDENTIFIER NULL;
                ALTER TABLE exams.MockExamResults ADD NewTopicId UNIQUEIDENTIFIER NULL;
                """);

            migrationBuilder.Sql(
                """
                -- 3. Mevcut string anahtarları üzerinden ilişkileri bağla (veri kaybı olmadan Guid'e aktarım)
                UPDATE t
                SET t.NewExamSubjectId = s.NewId
                FROM exams.ExamTopics t
                INNER JOIN exams.ExamSubjects s ON t.ExamSubjectId = s.Id;

                UPDATE m
                SET m.NewSubjectId = s.NewId
                FROM exams.MockExamResults m
                INNER JOIN exams.ExamSubjects s ON m.SubjectId = s.Id;

                UPDATE m
                SET m.NewTopicId = t.NewId
                FROM exams.MockExamResults m
                INNER JOIN exams.ExamTopics t ON m.TopicId = t.Id;

                UPDATE exams.MockExamResults SET NewSubjectId = NEWID() WHERE NewSubjectId IS NULL;
                """);

            migrationBuilder.Sql(
                """
                -- 4. Geçici varsayılan kısıtları ve eski string kolonları kaldır, yeni kolonları yeniden adlandır
                ALTER TABLE exams.ExamSubjects DROP CONSTRAINT DF_ExamSubjects_NewId;
                ALTER TABLE exams.ExamTopics DROP CONSTRAINT DF_ExamTopics_NewId;

                ALTER TABLE exams.ExamTopics DROP COLUMN ExamSubjectId;
                ALTER TABLE exams.ExamTopics DROP COLUMN Id;
                ALTER TABLE exams.ExamSubjects DROP COLUMN Id;
                ALTER TABLE exams.MockExamResults DROP COLUMN SubjectId;
                ALTER TABLE exams.MockExamResults DROP COLUMN TopicId;

                EXEC sp_rename 'exams.ExamSubjects.NewId', 'Id', 'COLUMN';
                EXEC sp_rename 'exams.ExamTopics.NewId', 'Id', 'COLUMN';
                EXEC sp_rename 'exams.ExamTopics.NewExamSubjectId', 'ExamSubjectId', 'COLUMN';
                EXEC sp_rename 'exams.MockExamResults.NewSubjectId', 'SubjectId', 'COLUMN';
                EXEC sp_rename 'exams.MockExamResults.NewTopicId', 'TopicId', 'COLUMN';
                """);

            migrationBuilder.Sql(
                """
                -- 5. Gerekli NOT NULL kısıtını sağla ve anahtar/indeks kısıtlarını yeniden oluştur
                ALTER TABLE exams.MockExamResults ALTER COLUMN SubjectId UNIQUEIDENTIFIER NOT NULL;

                ALTER TABLE exams.ExamSubjects ADD CONSTRAINT PK_ExamSubjects PRIMARY KEY (Id);
                ALTER TABLE exams.ExamTopics ADD CONSTRAINT PK_ExamTopics PRIMARY KEY (Id);
                CREATE NONCLUSTERED INDEX IX_ExamTopics_ExamSubjectId ON exams.ExamTopics (ExamSubjectId);
                ALTER TABLE exams.ExamTopics ADD CONSTRAINT FK_ExamTopics_ExamSubjects_ExamSubjectId
                    FOREIGN KEY (ExamSubjectId) REFERENCES exams.ExamSubjects (Id) ON DELETE CASCADE;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                IF OBJECT_ID('exams.FK_ExamTopics_ExamSubjects_ExamSubjectId', 'F') IS NOT NULL
                    ALTER TABLE exams.ExamTopics DROP CONSTRAINT FK_ExamTopics_ExamSubjects_ExamSubjectId;

                IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_ExamTopics_ExamSubjectId' AND object_id = OBJECT_ID('exams.ExamTopics'))
                    DROP INDEX IX_ExamTopics_ExamSubjectId ON exams.ExamTopics;

                IF OBJECT_ID('exams.PK_ExamTopics', 'PK') IS NOT NULL
                    ALTER TABLE exams.ExamTopics DROP CONSTRAINT PK_ExamTopics;

                IF OBJECT_ID('exams.PK_ExamSubjects', 'PK') IS NOT NULL
                    ALTER TABLE exams.ExamSubjects DROP CONSTRAINT PK_ExamSubjects;

                ALTER TABLE exams.ExamSubjects ADD OldId NVARCHAR(100) NOT NULL CONSTRAINT DF_ExamSubjects_OldId DEFAULT CONVERT(NVARCHAR(100), NEWID());
                ALTER TABLE exams.ExamTopics ADD OldId NVARCHAR(100) NOT NULL CONSTRAINT DF_ExamTopics_OldId DEFAULT CONVERT(NVARCHAR(100), NEWID());
                ALTER TABLE exams.ExamTopics ADD OldExamSubjectId NVARCHAR(100) NULL;
                ALTER TABLE exams.MockExamResults ADD OldSubjectId NVARCHAR(100) NULL;
                ALTER TABLE exams.MockExamResults ADD OldTopicId NVARCHAR(100) NULL;
                """);

            migrationBuilder.Sql(
                """
                UPDATE exams.ExamSubjects SET OldId = CONVERT(NVARCHAR(100), Id);
                UPDATE exams.ExamTopics SET OldId = CONVERT(NVARCHAR(100), Id), OldExamSubjectId = CONVERT(NVARCHAR(100), ExamSubjectId);
                UPDATE exams.MockExamResults SET OldSubjectId = CONVERT(NVARCHAR(100), SubjectId), OldTopicId = CONVERT(NVARCHAR(100), TopicId);
                """);

            migrationBuilder.Sql(
                """
                ALTER TABLE exams.ExamSubjects DROP CONSTRAINT DF_ExamSubjects_OldId;
                ALTER TABLE exams.ExamTopics DROP CONSTRAINT DF_ExamTopics_OldId;

                ALTER TABLE exams.ExamTopics DROP COLUMN ExamSubjectId;
                ALTER TABLE exams.ExamTopics DROP COLUMN Id;
                ALTER TABLE exams.ExamSubjects DROP COLUMN Id;
                ALTER TABLE exams.MockExamResults DROP COLUMN SubjectId;
                ALTER TABLE exams.MockExamResults DROP COLUMN TopicId;

                EXEC sp_rename 'exams.ExamSubjects.OldId', 'Id', 'COLUMN';
                EXEC sp_rename 'exams.ExamTopics.OldId', 'Id', 'COLUMN';
                EXEC sp_rename 'exams.ExamTopics.OldExamSubjectId', 'ExamSubjectId', 'COLUMN';
                EXEC sp_rename 'exams.MockExamResults.OldSubjectId', 'SubjectId', 'COLUMN';
                EXEC sp_rename 'exams.MockExamResults.OldTopicId', 'TopicId', 'COLUMN';
                """);

            migrationBuilder.Sql(
                """
                ALTER TABLE exams.MockExamResults ALTER COLUMN SubjectId NVARCHAR(100) NOT NULL;

                ALTER TABLE exams.ExamSubjects ADD CONSTRAINT PK_ExamSubjects PRIMARY KEY (Id);
                ALTER TABLE exams.ExamTopics ADD CONSTRAINT PK_ExamTopics PRIMARY KEY (Id);
                CREATE NONCLUSTERED INDEX IX_ExamTopics_ExamSubjectId ON exams.ExamTopics (ExamSubjectId);
                ALTER TABLE exams.ExamTopics ADD CONSTRAINT FK_ExamTopics_ExamSubjects_ExamSubjectId
                    FOREIGN KEY (ExamSubjectId) REFERENCES exams.ExamSubjects (Id) ON DELETE CASCADE;
                """);
        }
    }
}

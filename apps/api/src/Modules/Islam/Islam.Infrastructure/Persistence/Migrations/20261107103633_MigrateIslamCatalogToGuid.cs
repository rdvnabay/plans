using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Modules.Islam.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class MigrateIslamCatalogToGuid : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                -- 1. Bağımlı yabancı anahtar, indeks ve birincil anahtar kısıtlarını kaldır
                IF OBJECT_ID('islam.FK_IslamTopics_IslamCategories_CategoryId', 'F') IS NOT NULL
                    ALTER TABLE islam.IslamTopics DROP CONSTRAINT FK_IslamTopics_IslamCategories_CategoryId;

                IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_IslamTopics_CategoryId' AND object_id = OBJECT_ID('islam.IslamTopics'))
                    DROP INDEX IX_IslamTopics_CategoryId ON islam.IslamTopics;

                IF OBJECT_ID('islam.PK_IslamTopics', 'PK') IS NOT NULL
                    ALTER TABLE islam.IslamTopics DROP CONSTRAINT PK_IslamTopics;

                IF OBJECT_ID('islam.PK_IslamCategories', 'PK') IS NOT NULL
                    ALTER TABLE islam.IslamCategories DROP CONSTRAINT PK_IslamCategories;

                -- 2. Yeni uniqueidentifier kolonlarını ekle
                ALTER TABLE islam.IslamCategories ADD NewId UNIQUEIDENTIFIER NOT NULL CONSTRAINT DF_IslamCategories_NewId DEFAULT NEWID();
                ALTER TABLE islam.IslamTopics ADD NewId UNIQUEIDENTIFIER NOT NULL CONSTRAINT DF_IslamTopics_NewId DEFAULT NEWID();
                ALTER TABLE islam.IslamTopics ADD NewCategoryId UNIQUEIDENTIFIER NULL;
                ALTER TABLE islam.IslamStudyNotes ADD NewTopicId UNIQUEIDENTIFIER NULL;
                """);

            migrationBuilder.Sql(
                """
                -- 3. Mevcut string anahtarları üzerinden ilişkileri bağla (veri kaybı olmadan Guid'e aktarım)
                UPDATE t
                SET t.NewCategoryId = c.NewId
                FROM islam.IslamTopics t
                INNER JOIN islam.IslamCategories c ON t.CategoryId = c.Id;

                UPDATE n
                SET n.NewTopicId = t.NewId
                FROM islam.IslamStudyNotes n
                INNER JOIN islam.IslamTopics t ON n.TopicId = t.Id;

                UPDATE islam.IslamTopics SET NewCategoryId = NEWID() WHERE NewCategoryId IS NULL;
                UPDATE islam.IslamStudyNotes SET NewTopicId = NEWID() WHERE NewTopicId IS NULL;
                """);

            migrationBuilder.Sql(
                """
                -- 4. Geçici varsayılan kısıtları ve eski string kolonları kaldır, yeni kolonları yeniden adlandır
                ALTER TABLE islam.IslamCategories DROP CONSTRAINT DF_IslamCategories_NewId;
                ALTER TABLE islam.IslamTopics DROP CONSTRAINT DF_IslamTopics_NewId;

                ALTER TABLE islam.IslamTopics DROP COLUMN CategoryId;
                ALTER TABLE islam.IslamTopics DROP COLUMN Id;
                ALTER TABLE islam.IslamCategories DROP COLUMN Id;
                ALTER TABLE islam.IslamStudyNotes DROP COLUMN TopicId;

                EXEC sp_rename 'islam.IslamCategories.NewId', 'Id', 'COLUMN';
                EXEC sp_rename 'islam.IslamTopics.NewId', 'Id', 'COLUMN';
                EXEC sp_rename 'islam.IslamTopics.NewCategoryId', 'CategoryId', 'COLUMN';
                EXEC sp_rename 'islam.IslamStudyNotes.NewTopicId', 'TopicId', 'COLUMN';
                """);

            migrationBuilder.Sql(
                """
                -- 5. Gerekli NOT NULL kısıtlarını sağla ve anahtar/indeks kısıtlarını yeniden oluştur
                ALTER TABLE islam.IslamTopics ALTER COLUMN CategoryId UNIQUEIDENTIFIER NOT NULL;
                ALTER TABLE islam.IslamStudyNotes ALTER COLUMN TopicId UNIQUEIDENTIFIER NOT NULL;

                ALTER TABLE islam.IslamCategories ADD CONSTRAINT PK_IslamCategories PRIMARY KEY (Id);
                ALTER TABLE islam.IslamTopics ADD CONSTRAINT PK_IslamTopics PRIMARY KEY (Id);
                CREATE NONCLUSTERED INDEX IX_IslamTopics_CategoryId ON islam.IslamTopics (CategoryId);
                ALTER TABLE islam.IslamTopics ADD CONSTRAINT FK_IslamTopics_IslamCategories_CategoryId
                    FOREIGN KEY (CategoryId) REFERENCES islam.IslamCategories (Id) ON DELETE CASCADE;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                IF OBJECT_ID('islam.FK_IslamTopics_IslamCategories_CategoryId', 'F') IS NOT NULL
                    ALTER TABLE islam.IslamTopics DROP CONSTRAINT FK_IslamTopics_IslamCategories_CategoryId;

                IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_IslamTopics_CategoryId' AND object_id = OBJECT_ID('islam.IslamTopics'))
                    DROP INDEX IX_IslamTopics_CategoryId ON islam.IslamTopics;

                IF OBJECT_ID('islam.PK_IslamTopics', 'PK') IS NOT NULL
                    ALTER TABLE islam.IslamTopics DROP CONSTRAINT PK_IslamTopics;

                IF OBJECT_ID('islam.PK_IslamCategories', 'PK') IS NOT NULL
                    ALTER TABLE islam.IslamCategories DROP CONSTRAINT PK_IslamCategories;

                ALTER TABLE islam.IslamCategories ADD OldId NVARCHAR(100) NOT NULL CONSTRAINT DF_IslamCategories_OldId DEFAULT CONVERT(NVARCHAR(100), NEWID());
                ALTER TABLE islam.IslamTopics ADD OldId NVARCHAR(100) NOT NULL CONSTRAINT DF_IslamTopics_OldId DEFAULT CONVERT(NVARCHAR(100), NEWID());
                ALTER TABLE islam.IslamTopics ADD OldCategoryId NVARCHAR(100) NULL;
                ALTER TABLE islam.IslamStudyNotes ADD OldTopicId NVARCHAR(MAX) NULL;
                """);

            migrationBuilder.Sql(
                """
                UPDATE islam.IslamCategories SET OldId = CONVERT(NVARCHAR(100), Id);
                UPDATE islam.IslamTopics SET OldId = CONVERT(NVARCHAR(100), Id), OldCategoryId = CONVERT(NVARCHAR(100), CategoryId);
                UPDATE islam.IslamStudyNotes SET OldTopicId = CONVERT(NVARCHAR(MAX), TopicId);
                """);

            migrationBuilder.Sql(
                """
                ALTER TABLE islam.IslamCategories DROP CONSTRAINT DF_IslamCategories_OldId;
                ALTER TABLE islam.IslamTopics DROP CONSTRAINT DF_IslamTopics_OldId;

                ALTER TABLE islam.IslamTopics DROP COLUMN CategoryId;
                ALTER TABLE islam.IslamTopics DROP COLUMN Id;
                ALTER TABLE islam.IslamCategories DROP COLUMN Id;
                ALTER TABLE islam.IslamStudyNotes DROP COLUMN TopicId;

                EXEC sp_rename 'islam.IslamCategories.OldId', 'Id', 'COLUMN';
                EXEC sp_rename 'islam.IslamTopics.OldId', 'Id', 'COLUMN';
                EXEC sp_rename 'islam.IslamTopics.OldCategoryId', 'CategoryId', 'COLUMN';
                EXEC sp_rename 'islam.IslamStudyNotes.OldTopicId', 'TopicId', 'COLUMN';
                """);

            migrationBuilder.Sql(
                """
                ALTER TABLE islam.IslamTopics ALTER COLUMN CategoryId NVARCHAR(100) NOT NULL;
                ALTER TABLE islam.IslamStudyNotes ALTER COLUMN TopicId NVARCHAR(MAX) NOT NULL;

                ALTER TABLE islam.IslamCategories ADD CONSTRAINT PK_IslamCategories PRIMARY KEY (Id);
                ALTER TABLE islam.IslamTopics ADD CONSTRAINT PK_IslamTopics PRIMARY KEY (Id);
                CREATE NONCLUSTERED INDEX IX_IslamTopics_CategoryId ON islam.IslamTopics (CategoryId);
                ALTER TABLE islam.IslamTopics ADD CONSTRAINT FK_IslamTopics_IslamCategories_CategoryId
                    FOREIGN KEY (CategoryId) REFERENCES islam.IslamCategories (Id) ON DELETE CASCADE;
                """);
        }
    }
}

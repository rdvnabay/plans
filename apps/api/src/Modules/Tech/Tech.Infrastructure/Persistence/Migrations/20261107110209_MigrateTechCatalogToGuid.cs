using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PersonalHub.Modules.Tech.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class MigrateTechCatalogToGuid : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                -- 1. Bağımlı yabancı anahtar, indeks ve birincil anahtar kısıtlarını kaldır
                IF OBJECT_ID('tech.FK_TechResources_TechTopics_TopicId', 'F') IS NOT NULL
                    ALTER TABLE tech.TechResources DROP CONSTRAINT FK_TechResources_TechTopics_TopicId;

                IF OBJECT_ID('tech.FK_TechTopicProgress_TechTopics_TopicId', 'F') IS NOT NULL
                    ALTER TABLE tech.TechTopicProgress DROP CONSTRAINT FK_TechTopicProgress_TechTopics_TopicId;

                IF OBJECT_ID('tech.FK_TechTopics_TechPhases_PhaseId', 'F') IS NOT NULL
                    ALTER TABLE tech.TechTopics DROP CONSTRAINT FK_TechTopics_TechPhases_PhaseId;

                IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_TechResources_TopicId' AND object_id = OBJECT_ID('tech.TechResources'))
                    DROP INDEX IX_TechResources_TopicId ON tech.TechResources;

                IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_TechTopicProgress_TopicId' AND object_id = OBJECT_ID('tech.TechTopicProgress'))
                    DROP INDEX IX_TechTopicProgress_TopicId ON tech.TechTopicProgress;

                IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_TechTopicProgress_UserId_TopicId' AND object_id = OBJECT_ID('tech.TechTopicProgress'))
                    DROP INDEX IX_TechTopicProgress_UserId_TopicId ON tech.TechTopicProgress;

                IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_TechTopics_PhaseId' AND object_id = OBJECT_ID('tech.TechTopics'))
                    DROP INDEX IX_TechTopics_PhaseId ON tech.TechTopics;

                IF OBJECT_ID('tech.PK_TechTopics', 'PK') IS NOT NULL
                    ALTER TABLE tech.TechTopics DROP CONSTRAINT PK_TechTopics;

                IF OBJECT_ID('tech.PK_TechPhases', 'PK') IS NOT NULL
                    ALTER TABLE tech.TechPhases DROP CONSTRAINT PK_TechPhases;

                -- 2. Yeni uniqueidentifier kolonlarını ekle
                ALTER TABLE tech.TechPhases ADD NewId UNIQUEIDENTIFIER NOT NULL CONSTRAINT DF_TechPhases_NewId DEFAULT NEWID();
                ALTER TABLE tech.TechTopics ADD NewId UNIQUEIDENTIFIER NOT NULL CONSTRAINT DF_TechTopics_NewId DEFAULT NEWID();
                ALTER TABLE tech.TechTopics ADD NewPhaseId UNIQUEIDENTIFIER NULL;
                ALTER TABLE tech.TechResources ADD NewTopicId UNIQUEIDENTIFIER NULL;
                ALTER TABLE tech.TechTopicProgress ADD NewTopicId UNIQUEIDENTIFIER NULL;
                """);

            migrationBuilder.Sql(
                """
                -- 3. Mevcut string anahtarları üzerinden ilişkileri bağla (veri kaybı olmadan Guid'e aktarım)
                UPDATE t
                SET t.NewPhaseId = p.NewId
                FROM tech.TechTopics t
                INNER JOIN tech.TechPhases p ON t.PhaseId = p.Id;

                UPDATE r
                SET r.NewTopicId = t.NewId
                FROM tech.TechResources r
                INNER JOIN tech.TechTopics t ON r.TopicId = t.Id;

                UPDATE tp
                SET tp.NewTopicId = t.NewId
                FROM tech.TechTopicProgress tp
                INNER JOIN tech.TechTopics t ON tp.TopicId = t.Id;

                DELETE FROM tech.TechTopicProgress WHERE NewTopicId IS NULL;
                DELETE FROM tech.TechResources WHERE NewTopicId IS NULL;
                DELETE FROM tech.TechTopics WHERE NewPhaseId IS NULL;
                """);

            migrationBuilder.Sql(
                """
                -- 4. Geçici varsayılan kısıtları ve eski string kolonları kaldır, yeni kolonları yeniden adlandır
                ALTER TABLE tech.TechPhases DROP CONSTRAINT DF_TechPhases_NewId;
                ALTER TABLE tech.TechTopics DROP CONSTRAINT DF_TechTopics_NewId;

                ALTER TABLE tech.TechTopics DROP COLUMN PhaseId;
                ALTER TABLE tech.TechTopics DROP COLUMN Id;
                ALTER TABLE tech.TechPhases DROP COLUMN Id;
                ALTER TABLE tech.TechResources DROP COLUMN TopicId;
                ALTER TABLE tech.TechTopicProgress DROP COLUMN TopicId;

                EXEC sp_rename 'tech.TechPhases.NewId', 'Id', 'COLUMN';
                EXEC sp_rename 'tech.TechTopics.NewId', 'Id', 'COLUMN';
                EXEC sp_rename 'tech.TechTopics.NewPhaseId', 'PhaseId', 'COLUMN';
                EXEC sp_rename 'tech.TechResources.NewTopicId', 'TopicId', 'COLUMN';
                EXEC sp_rename 'tech.TechTopicProgress.NewTopicId', 'TopicId', 'COLUMN';
                """);

            migrationBuilder.Sql(
                """
                -- 5. Gerekli NOT NULL kısıtlarını sağla ve anahtar/indeks kısıtlarını yeniden oluştur
                ALTER TABLE tech.TechTopics ALTER COLUMN PhaseId UNIQUEIDENTIFIER NOT NULL;
                ALTER TABLE tech.TechResources ALTER COLUMN TopicId UNIQUEIDENTIFIER NOT NULL;
                ALTER TABLE tech.TechTopicProgress ALTER COLUMN TopicId UNIQUEIDENTIFIER NOT NULL;

                ALTER TABLE tech.TechPhases ADD CONSTRAINT PK_TechPhases PRIMARY KEY (Id);
                ALTER TABLE tech.TechTopics ADD CONSTRAINT PK_TechTopics PRIMARY KEY (Id);

                CREATE NONCLUSTERED INDEX IX_TechTopics_PhaseId ON tech.TechTopics (PhaseId);
                CREATE NONCLUSTERED INDEX IX_TechResources_TopicId ON tech.TechResources (TopicId);
                CREATE NONCLUSTERED INDEX IX_TechTopicProgress_TopicId ON tech.TechTopicProgress (TopicId);
                CREATE UNIQUE NONCLUSTERED INDEX IX_TechTopicProgress_UserId_TopicId ON tech.TechTopicProgress (UserId, TopicId);

                ALTER TABLE tech.TechTopics ADD CONSTRAINT FK_TechTopics_TechPhases_PhaseId
                    FOREIGN KEY (PhaseId) REFERENCES tech.TechPhases (Id) ON DELETE CASCADE;

                ALTER TABLE tech.TechResources ADD CONSTRAINT FK_TechResources_TechTopics_TopicId
                    FOREIGN KEY (TopicId) REFERENCES tech.TechTopics (Id) ON DELETE CASCADE;

                ALTER TABLE tech.TechTopicProgress ADD CONSTRAINT FK_TechTopicProgress_TechTopics_TopicId
                    FOREIGN KEY (TopicId) REFERENCES tech.TechTopics (Id) ON DELETE CASCADE;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                IF OBJECT_ID('tech.FK_TechResources_TechTopics_TopicId', 'F') IS NOT NULL
                    ALTER TABLE tech.TechResources DROP CONSTRAINT FK_TechResources_TechTopics_TopicId;

                IF OBJECT_ID('tech.FK_TechTopicProgress_TechTopics_TopicId', 'F') IS NOT NULL
                    ALTER TABLE tech.TechTopicProgress DROP CONSTRAINT FK_TechTopicProgress_TechTopics_TopicId;

                IF OBJECT_ID('tech.FK_TechTopics_TechPhases_PhaseId', 'F') IS NOT NULL
                    ALTER TABLE tech.TechTopics DROP CONSTRAINT FK_TechTopics_TechPhases_PhaseId;

                IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_TechResources_TopicId' AND object_id = OBJECT_ID('tech.TechResources'))
                    DROP INDEX IX_TechResources_TopicId ON tech.TechResources;

                IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_TechTopicProgress_TopicId' AND object_id = OBJECT_ID('tech.TechTopicProgress'))
                    DROP INDEX IX_TechTopicProgress_TopicId ON tech.TechTopicProgress;

                IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_TechTopicProgress_UserId_TopicId' AND object_id = OBJECT_ID('tech.TechTopicProgress'))
                    DROP INDEX IX_TechTopicProgress_UserId_TopicId ON tech.TechTopicProgress;

                IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_TechTopics_PhaseId' AND object_id = OBJECT_ID('tech.TechTopics'))
                    DROP INDEX IX_TechTopics_PhaseId ON tech.TechTopics;

                IF OBJECT_ID('tech.PK_TechTopics', 'PK') IS NOT NULL
                    ALTER TABLE tech.TechTopics DROP CONSTRAINT PK_TechTopics;

                IF OBJECT_ID('tech.PK_TechPhases', 'PK') IS NOT NULL
                    ALTER TABLE tech.TechPhases DROP CONSTRAINT PK_TechPhases;

                ALTER TABLE tech.TechPhases ADD OldId NVARCHAR(100) NOT NULL CONSTRAINT DF_TechPhases_OldId DEFAULT CONVERT(NVARCHAR(100), NEWID());
                ALTER TABLE tech.TechTopics ADD OldId NVARCHAR(100) NOT NULL CONSTRAINT DF_TechTopics_OldId DEFAULT CONVERT(NVARCHAR(100), NEWID());
                ALTER TABLE tech.TechTopics ADD OldPhaseId NVARCHAR(100) NULL;
                ALTER TABLE tech.TechResources ADD OldTopicId NVARCHAR(100) NULL;
                ALTER TABLE tech.TechTopicProgress ADD OldTopicId NVARCHAR(100) NULL;
                """);

            migrationBuilder.Sql(
                """
                UPDATE tech.TechPhases SET OldId = CONVERT(NVARCHAR(100), Id);
                UPDATE tech.TechTopics SET OldId = CONVERT(NVARCHAR(100), Id), OldPhaseId = CONVERT(NVARCHAR(100), PhaseId);
                UPDATE tech.TechResources SET OldTopicId = CONVERT(NVARCHAR(100), TopicId);
                UPDATE tech.TechTopicProgress SET OldTopicId = CONVERT(NVARCHAR(100), TopicId);
                """);

            migrationBuilder.Sql(
                """
                ALTER TABLE tech.TechPhases DROP CONSTRAINT DF_TechPhases_OldId;
                ALTER TABLE tech.TechTopics DROP CONSTRAINT DF_TechTopics_OldId;

                ALTER TABLE tech.TechTopics DROP COLUMN PhaseId;
                ALTER TABLE tech.TechTopics DROP COLUMN Id;
                ALTER TABLE tech.TechPhases DROP COLUMN Id;
                ALTER TABLE tech.TechResources DROP COLUMN TopicId;
                ALTER TABLE tech.TechTopicProgress DROP COLUMN TopicId;

                EXEC sp_rename 'tech.TechPhases.OldId', 'Id', 'COLUMN';
                EXEC sp_rename 'tech.TechTopics.OldId', 'Id', 'COLUMN';
                EXEC sp_rename 'tech.TechTopics.OldPhaseId', 'PhaseId', 'COLUMN';
                EXEC sp_rename 'tech.TechResources.OldTopicId', 'TopicId', 'COLUMN';
                EXEC sp_rename 'tech.TechTopicProgress.OldTopicId', 'TopicId', 'COLUMN';
                """);

            migrationBuilder.Sql(
                """
                ALTER TABLE tech.TechTopics ALTER COLUMN PhaseId NVARCHAR(100) NOT NULL;
                ALTER TABLE tech.TechResources ALTER COLUMN TopicId NVARCHAR(100) NOT NULL;
                ALTER TABLE tech.TechTopicProgress ALTER COLUMN TopicId NVARCHAR(100) NOT NULL;

                ALTER TABLE tech.TechPhases ADD CONSTRAINT PK_TechPhases PRIMARY KEY (Id);
                ALTER TABLE tech.TechTopics ADD CONSTRAINT PK_TechTopics PRIMARY KEY (Id);

                CREATE NONCLUSTERED INDEX IX_TechTopics_PhaseId ON tech.TechTopics (PhaseId);
                CREATE NONCLUSTERED INDEX IX_TechResources_TopicId ON tech.TechResources (TopicId);
                CREATE NONCLUSTERED INDEX IX_TechTopicProgress_TopicId ON tech.TechTopicProgress (TopicId);
                CREATE UNIQUE NONCLUSTERED INDEX IX_TechTopicProgress_UserId_TopicId ON tech.TechTopicProgress (UserId, TopicId);

                ALTER TABLE tech.TechTopics ADD CONSTRAINT FK_TechTopics_TechPhases_PhaseId
                    FOREIGN KEY (PhaseId) REFERENCES tech.TechPhases (Id) ON DELETE CASCADE;

                ALTER TABLE tech.TechResources ADD CONSTRAINT FK_TechResources_TechTopics_TopicId
                    FOREIGN KEY (TopicId) REFERENCES tech.TechTopics (Id) ON DELETE CASCADE;

                ALTER TABLE tech.TechTopicProgress ADD CONSTRAINT FK_TechTopicProgress_TechTopics_TopicId
                    FOREIGN KEY (TopicId) REFERENCES tech.TechTopics (Id) ON DELETE CASCADE;
                """);
        }
    }
}

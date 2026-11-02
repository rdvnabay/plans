/*
   Adopt the already-created local PersonalHubDb into EF Core migration tracking.

   Preconditions:
   - A restorable backup of PersonalHubDb has been created and verified.
   - The existing schema has been reviewed against InitialSchema.cs.
   - Run this script in the PersonalHubDb database, once, during a maintenance window.

   This records the existing schema as InitialSchema. It does not create or alter
   application tables and does not read or change application data.
*/
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF DB_NAME() <> N'PersonalHubDb'
    THROW 51000, 'Refusing to baseline: the active database is not PersonalHubDb.', 1;

IF OBJECT_ID(N'dbo.__EFMigrationsHistory', N'U') IS NOT NULL
    THROW 51001, 'Refusing to baseline: __EFMigrationsHistory already exists.', 1;

DECLARE @ExpectedTables TABLE (Name sysname PRIMARY KEY);
INSERT INTO @ExpectedTables (Name)
VALUES
    (N'BookNotes'), (N'Books'), (N'ExamSubjects'), (N'ExamTopics'),
    (N'Goals'), (N'IslamCategories'), (N'IslamStudyNotes'), (N'IslamTopics'),
    (N'LanguageProfiles'), (N'PersonalRecords'), (N'SportSessions'),
    (N'StudySessions'), (N'TechPhases'), (N'TechPortfolioProjects'),
    (N'TechResources'), (N'TechTopics'), (N'VocabularyCards');

IF (SELECT COUNT(*) FROM sys.tables WHERE is_ms_shipped = 0) <> 17
    THROW 51002, 'Refusing to baseline: the application table count is not 17.', 1;

IF EXISTS
(
    SELECT Name FROM @ExpectedTables
    EXCEPT
    SELECT name FROM sys.tables WHERE is_ms_shipped = 0
)
    THROW 51003, 'Refusing to baseline: an expected application table is missing.', 1;

IF EXISTS
(
    SELECT name FROM sys.tables WHERE is_ms_shipped = 0
    EXCEPT
    SELECT Name FROM @ExpectedTables
)
    THROW 51004, 'Refusing to baseline: an unexpected application table exists.', 1;

IF (SELECT COUNT(*) FROM sys.key_constraints WHERE type = 'PK' AND parent_object_id IN (SELECT object_id FROM sys.tables WHERE is_ms_shipped = 0)) <> 17
    THROW 51010, 'Refusing to baseline: expected one primary key per application table.', 1;

IF EXISTS
(
    SELECT t.name
    FROM sys.tables t
    WHERE t.is_ms_shipped = 0
      AND NOT EXISTS
      (
          SELECT 1
          FROM sys.key_constraints pk
          WHERE pk.parent_object_id = t.object_id
            AND pk.type = 'PK'
            AND pk.name = N'PK_' + t.name
      )
)
    THROW 51011, 'Refusing to baseline: an application primary key name does not match.', 1;

DECLARE @ExpectedForeignKeys TABLE (Name sysname PRIMARY KEY);
INSERT INTO @ExpectedForeignKeys (Name)
VALUES
    (N'FK_ExamTopics_ExamSubjects_ExamSubjectId'),
    (N'FK_IslamTopics_IslamCategories_CategoryId'),
    (N'FK_TechResources_TechTopics_TopicId'),
    (N'FK_TechTopics_TechPhases_PhaseId');

IF (SELECT COUNT(*) FROM sys.foreign_keys) <> 4
    THROW 51005, 'Refusing to baseline: the foreign key count is not 4.', 1;

IF EXISTS
(
    SELECT Name FROM @ExpectedForeignKeys
    EXCEPT
    SELECT name FROM sys.foreign_keys
)
    THROW 51006, 'Refusing to baseline: expected foreign keys do not match.', 1;

IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE delete_referential_action <> 1)
    THROW 51012, 'Refusing to baseline: a foreign key does not use cascade delete.', 1;

DECLARE @ExpectedIndexes TABLE (Name sysname PRIMARY KEY, TableName sysname NOT NULL);
INSERT INTO @ExpectedIndexes (Name, TableName)
VALUES
    (N'IX_ExamTopics_ExamSubjectId', N'ExamTopics'),
    (N'IX_IslamTopics_CategoryId', N'IslamTopics'),
    (N'IX_StudySessions_UserId_ModuleType', N'StudySessions'),
    (N'IX_TechResources_TopicId', N'TechResources'),
    (N'IX_TechTopics_PhaseId', N'TechTopics');

IF (SELECT COUNT(*) FROM @ExpectedIndexes) <
   (SELECT COUNT(*) FROM sys.indexes i JOIN sys.tables t ON t.object_id = i.object_id WHERE t.is_ms_shipped = 0 AND i.is_primary_key = 0 AND i.name IS NOT NULL)
    THROW 51008, 'Refusing to baseline: unexpected non-primary application indexes exist.', 1;

IF EXISTS
(
    SELECT e.Name, e.TableName FROM @ExpectedIndexes e
    EXCEPT
    SELECT i.name, t.name
    FROM sys.indexes i
    JOIN sys.tables t ON t.object_id = i.object_id
    WHERE t.is_ms_shipped = 0 AND i.is_primary_key = 0 AND i.name IS NOT NULL
)
    THROW 51009, 'Refusing to baseline: expected application indexes do not match.', 1;

IF COL_LENGTH(N'dbo.StudySessions', N'EmptyCount') IS NULL
    THROW 51007, 'Refusing to baseline: StudySessions.EmptyCount is missing.', 1;

BEGIN TRANSACTION;

CREATE TABLE dbo.__EFMigrationsHistory
(
    MigrationId nvarchar(150) NOT NULL,
    ProductVersion nvarchar(32) NOT NULL,
    CONSTRAINT PK___EFMigrationsHistory PRIMARY KEY (MigrationId)
);

INSERT INTO dbo.__EFMigrationsHistory (MigrationId, ProductVersion)
VALUES (N'20261011180619_InitialSchema', N'10.0.12');

COMMIT TRANSACTION;

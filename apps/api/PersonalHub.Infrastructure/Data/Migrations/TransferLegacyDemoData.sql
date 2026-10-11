/*
   One-time ownership transfer for the existing single-user demo dataset.
   Replace the email before running. Only rows currently owned by demo_user move.
*/
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF DB_NAME() <> N'PersonalHubDb'
    THROW 51200, 'Refusing to transfer data: the active database is not PersonalHubDb.', 1;

DECLARE @Email nvarchar(256) = N'REPLACE_WITH_YOUR_EMAIL';
IF @Email = N'REPLACE_WITH_YOUR_EMAIL' OR @Email NOT LIKE N'%_@_%._%'
    THROW 51201, 'Set @Email to the registered owner email first.', 1;

DECLARE @OwnerId nvarchar(100);
SELECT @OwnerId = CONVERT(nvarchar(36), Id)
FROM dbo.Users
WHERE Email = @Email COLLATE Latin1_General_100_CI_AS;

IF @OwnerId IS NULL
    THROW 51202, 'No registered user matches @Email.', 1;

BEGIN TRANSACTION;

UPDATE dbo.Books SET UserId = @OwnerId WHERE UserId = N'demo_user';
UPDATE dbo.Goals SET UserId = @OwnerId WHERE UserId = N'demo_user';
UPDATE dbo.IslamStudyNotes SET UserId = @OwnerId WHERE UserId = N'demo_user';
UPDATE dbo.LanguageProfiles SET UserId = @OwnerId WHERE UserId = N'demo_user';
UPDATE dbo.PersonalRecords SET UserId = @OwnerId WHERE UserId = N'demo_user';
UPDATE dbo.SportSessions SET UserId = @OwnerId WHERE UserId = N'demo_user';
UPDATE dbo.StudySessions SET UserId = @OwnerId WHERE UserId = N'demo_user';
UPDATE dbo.TechPortfolioProjects SET UserId = @OwnerId WHERE UserId = N'demo_user';
UPDATE dbo.VocabularyCards SET UserId = @OwnerId WHERE UserId = N'demo_user';

COMMIT TRANSACTION;

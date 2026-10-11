/*
   Grant the Administrator role to a registered PersonalHub account.
   Replace the email value before running once against the intended database.
*/
SET NOCOUNT ON;
SET XACT_ABORT ON;

IF DB_NAME() <> N'PersonalHubDb'
    THROW 51100, 'Refusing to grant role: the active database is not PersonalHubDb.', 1;

DECLARE @Email nvarchar(256) = N'REPLACE_WITH_YOUR_EMAIL';
IF @Email = N'REPLACE_WITH_YOUR_EMAIL' OR @Email NOT LIKE N'%_@_%._%'
    THROW 51101, 'Set @Email to the registered administrator account email first.', 1;

DECLARE @UserId uniqueidentifier;
SELECT @UserId = Id
FROM dbo.Users
WHERE Email = @Email COLLATE Latin1_General_100_CI_AS;

IF @UserId IS NULL
    THROW 51102, 'No registered user matches @Email.', 1;

BEGIN TRANSACTION;

DECLARE @RoleId uniqueidentifier;
SELECT @RoleId = Id
FROM dbo.AspNetRoles
WHERE NormalizedName = N'ADMINISTRATOR';

IF @RoleId IS NULL
BEGIN
    SET @RoleId = NEWID();
    INSERT INTO dbo.AspNetRoles (Id, Name, NormalizedName, ConcurrencyStamp)
    VALUES (@RoleId, N'Administrator', N'ADMINISTRATOR', CONVERT(nvarchar(36), NEWID()));
END;

IF NOT EXISTS (SELECT 1 FROM dbo.AspNetUserRoles WHERE UserId = @UserId AND RoleId = @RoleId)
    INSERT INTO dbo.AspNetUserRoles (UserId, RoleId) VALUES (@UserId, @RoleId);

COMMIT TRANSACTION;

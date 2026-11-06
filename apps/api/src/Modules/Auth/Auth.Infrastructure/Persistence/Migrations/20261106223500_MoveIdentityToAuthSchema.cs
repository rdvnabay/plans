using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using PersonalHub.Modules.Auth.Infrastructure.Persistence;

#nullable disable

namespace PersonalHub.Modules.Auth.Infrastructure.Persistence.Migrations;

[DbContext(typeof(AuthDbContext))]
[Migration("20261106223500_MoveIdentityToAuthSchema")]
public sealed class MoveIdentityToAuthSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "auth");

        migrationBuilder.Sql("""
            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'Users')
            BEGIN
                IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'AspNetRoles')
                    ALTER SCHEMA [auth] TRANSFER [dbo].[AspNetRoles];
                IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'AspNetRoleClaims')
                    ALTER SCHEMA [auth] TRANSFER [dbo].[AspNetRoleClaims];
                IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'AspNetUserRoles')
                    ALTER SCHEMA [auth] TRANSFER [dbo].[AspNetUserRoles];
                IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'AspNetUserClaims')
                    ALTER SCHEMA [auth] TRANSFER [dbo].[AspNetUserClaims];
                IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'AspNetUserLogins')
                    ALTER SCHEMA [auth] TRANSFER [dbo].[AspNetUserLogins];
                IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'AspNetUserTokens')
                    ALTER SCHEMA [auth] TRANSFER [dbo].[AspNetUserTokens];
                IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'RefreshTokens')
                    ALTER SCHEMA [auth] TRANSFER [dbo].[RefreshTokens];
                IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'dbo' AND t.name = 'Users')
                    ALTER SCHEMA [auth] TRANSFER [dbo].[Users];
            END
            ELSE IF NOT EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'auth' AND t.name = 'Users')
            BEGIN
                CREATE TABLE [auth].[AspNetRoles] (
                    [Id] uniqueidentifier NOT NULL,
                    [Name] nvarchar(256) NULL,
                    [NormalizedName] nvarchar(256) NULL,
                    [ConcurrencyStamp] nvarchar(max) NULL,
                    CONSTRAINT [PK_AspNetRoles] PRIMARY KEY ([Id])
                );

                CREATE TABLE [auth].[Users] (
                    [Id] uniqueidentifier NOT NULL,
                    [UserName] nvarchar(256) NULL,
                    [NormalizedUserName] nvarchar(256) NULL,
                    [Email] nvarchar(256) NULL,
                    [NormalizedEmail] nvarchar(256) NULL,
                    [EmailConfirmed] bit NOT NULL,
                    [PasswordHash] nvarchar(max) NULL,
                    [SecurityStamp] nvarchar(max) NULL,
                    [ConcurrencyStamp] nvarchar(max) NULL,
                    [PhoneNumber] nvarchar(max) NULL,
                    [PhoneNumberConfirmed] bit NOT NULL,
                    [TwoFactorEnabled] bit NOT NULL,
                    [LockoutEnd] datetimeoffset NULL,
                    [LockoutEnabled] bit NOT NULL,
                    [AccessFailedCount] int NOT NULL,
                    CONSTRAINT [PK_Users] PRIMARY KEY ([Id])
                );

                CREATE TABLE [auth].[AspNetRoleClaims] (
                    [Id] int IDENTITY(1,1) NOT NULL,
                    [RoleId] uniqueidentifier NOT NULL,
                    [ClaimType] nvarchar(max) NULL,
                    [ClaimValue] nvarchar(max) NULL,
                    CONSTRAINT [PK_AspNetRoleClaims] PRIMARY KEY ([Id]),
                    CONSTRAINT [FK_AspNetRoleClaims_AspNetRoles_RoleId] FOREIGN KEY ([RoleId]) REFERENCES [auth].[AspNetRoles] ([Id]) ON DELETE CASCADE
                );

                CREATE TABLE [auth].[AspNetUserClaims] (
                    [Id] int IDENTITY(1,1) NOT NULL,
                    [UserId] uniqueidentifier NOT NULL,
                    [ClaimType] nvarchar(max) NULL,
                    [ClaimValue] nvarchar(max) NULL,
                    CONSTRAINT [PK_AspNetUserClaims] PRIMARY KEY ([Id]),
                    CONSTRAINT [FK_AspNetUserClaims_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [auth].[Users] ([Id]) ON DELETE CASCADE
                );

                CREATE TABLE [auth].[AspNetUserLogins] (
                    [LoginProvider] nvarchar(450) NOT NULL,
                    [ProviderKey] nvarchar(450) NOT NULL,
                    [ProviderDisplayName] nvarchar(max) NULL,
                    [UserId] uniqueidentifier NOT NULL,
                    CONSTRAINT [PK_AspNetUserLogins] PRIMARY KEY ([LoginProvider], [ProviderKey]),
                    CONSTRAINT [FK_AspNetUserLogins_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [auth].[Users] ([Id]) ON DELETE CASCADE
                );

                CREATE TABLE [auth].[AspNetUserRoles] (
                    [UserId] uniqueidentifier NOT NULL,
                    [RoleId] uniqueidentifier NOT NULL,
                    CONSTRAINT [PK_AspNetUserRoles] PRIMARY KEY ([UserId], [RoleId]),
                    CONSTRAINT [FK_AspNetUserRoles_AspNetRoles_RoleId] FOREIGN KEY ([RoleId]) REFERENCES [auth].[AspNetRoles] ([Id]) ON DELETE CASCADE,
                    CONSTRAINT [FK_AspNetUserRoles_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [auth].[Users] ([Id]) ON DELETE CASCADE
                );

                CREATE TABLE [auth].[AspNetUserTokens] (
                    [UserId] uniqueidentifier NOT NULL,
                    [LoginProvider] nvarchar(450) NOT NULL,
                    [Name] nvarchar(450) NOT NULL,
                    [Value] nvarchar(max) NULL,
                    CONSTRAINT [PK_AspNetUserTokens] PRIMARY KEY ([UserId], [LoginProvider], [Name]),
                    CONSTRAINT [FK_AspNetUserTokens_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [auth].[Users] ([Id]) ON DELETE CASCADE
                );

                CREATE TABLE [auth].[RefreshTokens] (
                    [Id] uniqueidentifier NOT NULL,
                    [UserId] uniqueidentifier NOT NULL,
                    [FamilyId] uniqueidentifier NOT NULL,
                    [TokenHash] nchar(32) NOT NULL,
                    [CreatedAt] datetimeoffset NOT NULL,
                    [ExpiresAt] datetimeoffset NOT NULL,
                    [FamilyExpiresAt] datetimeoffset NOT NULL,
                    [ConsumedAt] datetimeoffset NULL,
                    [RevokedAt] datetimeoffset NULL,
                    [RevokedReason] nvarchar(40) NULL,
                    CONSTRAINT [PK_RefreshTokens] PRIMARY KEY ([Id]),
                    CONSTRAINT [FK_RefreshTokens_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [auth].[Users] ([Id]) ON DELETE CASCADE
                );

                CREATE UNIQUE INDEX [RoleNameIndex] ON [auth].[AspNetRoles] ([NormalizedName]) WHERE [NormalizedName] IS NOT NULL;
                CREATE INDEX [IX_AspNetRoleClaims_RoleId] ON [auth].[AspNetRoleClaims] ([RoleId]);
                CREATE INDEX [IX_AspNetUserClaims_UserId] ON [auth].[AspNetUserClaims] ([UserId]);
                CREATE INDEX [IX_AspNetUserLogins_UserId] ON [auth].[AspNetUserLogins] ([UserId]);
                CREATE INDEX [IX_AspNetUserRoles_RoleId] ON [auth].[AspNetUserRoles] ([RoleId]);
                CREATE INDEX [EmailIndex] ON [auth].[Users] ([NormalizedEmail]);
                CREATE UNIQUE INDEX [UserNameIndex] ON [auth].[Users] ([NormalizedUserName]) WHERE [NormalizedUserName] IS NOT NULL;
                CREATE INDEX [IX_RefreshTokens_FamilyId] ON [auth].[RefreshTokens] ([FamilyId]);
                CREATE UNIQUE INDEX [IX_RefreshTokens_TokenHash] ON [auth].[RefreshTokens] ([TokenHash]);
                CREATE INDEX [IX_RefreshTokens_UserId_ExpiresAt] ON [auth].[RefreshTokens] ([UserId], [ExpiresAt]);
            END
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(name: "dbo");

        migrationBuilder.Sql("""
            IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'auth' AND t.name = 'Users')
            BEGIN
                IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'auth' AND t.name = 'RefreshTokens')
                    ALTER SCHEMA [dbo] TRANSFER [auth].[RefreshTokens];
                IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'auth' AND t.name = 'AspNetUserTokens')
                    ALTER SCHEMA [dbo] TRANSFER [auth].[AspNetUserTokens];
                IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'auth' AND t.name = 'AspNetUserLogins')
                    ALTER SCHEMA [dbo] TRANSFER [auth].[AspNetUserLogins];
                IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'auth' AND t.name = 'AspNetUserClaims')
                    ALTER SCHEMA [dbo] TRANSFER [auth].[AspNetUserClaims];
                IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'auth' AND t.name = 'AspNetUserRoles')
                    ALTER SCHEMA [dbo] TRANSFER [auth].[AspNetUserRoles];
                IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'auth' AND t.name = 'AspNetRoleClaims')
                    ALTER SCHEMA [dbo] TRANSFER [auth].[AspNetRoleClaims];
                IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'auth' AND t.name = 'AspNetRoles')
                    ALTER SCHEMA [dbo] TRANSFER [auth].[AspNetRoles];
                IF EXISTS (SELECT 1 FROM sys.tables t JOIN sys.schemas s ON t.schema_id = s.schema_id WHERE s.name = 'auth' AND t.name = 'Users')
                    ALTER SCHEMA [dbo] TRANSFER [auth].[Users];
            END
            """);
    }
}

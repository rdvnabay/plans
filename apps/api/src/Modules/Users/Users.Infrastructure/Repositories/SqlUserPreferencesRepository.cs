using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Users.Application.Abstractions;
using PersonalHub.Modules.Users.Application.Contracts;
using PersonalHub.Modules.Users.Infrastructure.Persistence;

namespace PersonalHub.Modules.Users.Infrastructure.Repositories;

public sealed class SqlUserPreferencesRepository(UsersDbContext dbContext) : IUserPreferencesRepository
{
    public async Task<IReadOnlyCollection<string>?> GetEnabledModuleKeysAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var preferences = await dbContext.UserPreferences.AsNoTracking()
            .SingleOrDefaultAsync(x => x.UserId == userId, cancellationToken);

        if (preferences is null || string.IsNullOrWhiteSpace(preferences.EnabledModuleKeysJson))
        {
            return null;
        }

        try
        {
            return JsonSerializer.Deserialize<string[]>(preferences.EnabledModuleKeysJson) ?? [];
        }
        catch (JsonException)
        {
            return null;
        }
    }

    public async Task<bool> UpdateEnabledModuleKeysAsync(Guid userId, IReadOnlyCollection<string> enabledModuleKeys, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var preferences = await GetOrCreatePreferencesAsync(userId, cancellationToken);

        preferences.EnabledModuleKeysJson = JsonSerializer.Serialize(enabledModuleKeys
            .Append(ModuleCatalog.PreferenceVersionMarker)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Order(StringComparer.OrdinalIgnoreCase));

        return await SaveChangesWithConflictHandlingAsync(
            "Kullanıcı modül tercihleri başka bir yerde değiştirildi.",
            "Kullanıcı modül tercihleri kaydedilemedi.",
            cancellationToken);
    }

    public async Task<ExamPreparationPreferencesResponse?> GetExamPreparationAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var preferences = await dbContext.UserPreferences.AsNoTracking()
            .SingleOrDefaultAsync(x => x.UserId == userId, cancellationToken);

        return preferences is null
            ? null
            : new ExamPreparationPreferencesResponse(preferences.ExamType, preferences.ExamTargetNet, preferences.ExamDate);
    }

    public async Task<bool> UpdateExamPreparationAsync(Guid userId, string examType, decimal? targetNet, DateOnly? examDate, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var preferences = await GetOrCreatePreferencesAsync(userId, cancellationToken);

        preferences.ExamType = examType;
        preferences.ExamTargetNet = targetNet;
        preferences.ExamDate = examDate;

        return await SaveChangesWithConflictHandlingAsync(
            "Exam preparation preferences were modified concurrently.",
            "Exam preparation preferences could not be saved.",
            cancellationToken);
    }

    public async Task<bool> UpdateTimeZoneAsync(Guid userId, string timeZoneId, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var preferences = await GetOrCreatePreferencesAsync(userId, cancellationToken);

        preferences.TimeZoneId = timeZoneId;

        return await SaveChangesWithConflictHandlingAsync(
            "User time zone was modified concurrently.",
            "User time zone could not be saved.",
            cancellationToken);
    }

    private async Task<UserPreferences> GetOrCreatePreferencesAsync(Guid userId, CancellationToken cancellationToken)
    {
        var preferences = await dbContext.UserPreferences
            .SingleOrDefaultAsync(x => x.UserId == userId, cancellationToken);

        if (preferences is null)
        {
            preferences = new UserPreferences { UserId = userId };
            dbContext.UserPreferences.Add(preferences);
        }

        return preferences;
    }

    private async Task<bool> SaveChangesWithConflictHandlingAsync(string conflictMessage, string failureMessage, CancellationToken cancellationToken)
    {
        try
        {
            await dbContext.SaveChangesAsync(cancellationToken);
            return true;
        }
        catch (DbUpdateConcurrencyException ex)
        {
            throw new ConflictException(conflictMessage, ex);
        }
        catch (Exception ex) when (ex is not ConflictException)
        {
            throw new InvalidOperationException(failureMessage, ex);
        }
    }
}

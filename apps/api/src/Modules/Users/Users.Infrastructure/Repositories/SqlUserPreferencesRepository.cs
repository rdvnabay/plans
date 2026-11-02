using System.Text.Json;
using Microsoft.AspNetCore.Identity;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Infrastructure.Data.Identity;
using PersonalHub.Modules.Users.Application.Abstractions;
using PersonalHub.Modules.Users.Application.Contracts;

namespace PersonalHub.Modules.Users.Infrastructure.Repositories;

public sealed class SqlUserPreferencesRepository(UserManager<PersonalHubUser> userManager) : IUserPreferencesRepository
{
    public async Task<IReadOnlyCollection<string>?> GetEnabledModuleKeysAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var user = await userManager.FindByIdAsync(userId.ToString());
        if (user is null) return null;
        if (string.IsNullOrWhiteSpace(user.EnabledModuleKeysJson)) return null;

        try
        {
            return JsonSerializer.Deserialize<string[]>(user.EnabledModuleKeysJson) ?? [];
        }
        catch (JsonException)
        {
            return null;
        }
    }

    public async Task<bool> UpdateEnabledModuleKeysAsync(Guid userId, IReadOnlyCollection<string> enabledModuleKeys, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var user = await userManager.FindByIdAsync(userId.ToString());
        if (user is null) return false;

        user.EnabledModuleKeysJson = JsonSerializer.Serialize(enabledModuleKeys
            .Append(ModuleCatalog.PreferenceVersionMarker)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Order(StringComparer.OrdinalIgnoreCase));
        return await UpdateAsync(
            user,
            "Kullanıcı modül tercihleri başka bir yerde değiştirildi.",
            "Kullanıcı modül tercihleri kaydedilemedi.");
    }

    public async Task<ExamPreparationPreferencesResponse?> GetExamPreparationAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var user = await userManager.FindByIdAsync(userId.ToString());
        return user is null ? null : new ExamPreparationPreferencesResponse(user.ExamType, user.ExamTargetNet, user.ExamDate);
    }

    public async Task<bool> UpdateExamPreparationAsync(Guid userId, string examType, decimal? targetNet, DateOnly? examDate, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var user = await userManager.FindByIdAsync(userId.ToString());
        if (user is null) return false;

        user.ExamType = examType;
        user.ExamTargetNet = targetNet;
        user.ExamDate = examDate;
        return await UpdateAsync(
            user,
            "Exam preparation preferences were modified concurrently.",
            "Exam preparation preferences could not be saved.");
    }

    public async Task<bool> UpdateTimeZoneAsync(Guid userId, string timeZoneId, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var user = await userManager.FindByIdAsync(userId.ToString());
        if (user is null) return false;

        user.TimeZoneId = timeZoneId;
        return await UpdateAsync(
            user,
            "User time zone was modified concurrently.",
            "User time zone could not be saved.");
    }

    private async Task<bool> UpdateAsync(PersonalHubUser user, string conflictMessage, string failureMessage)
    {
        var result = await userManager.UpdateAsync(user);
        if (!result.Succeeded)
        {
            if (result.Errors.Any(error => string.Equals(error.Code, nameof(IdentityErrorDescriber.ConcurrencyFailure), StringComparison.Ordinal)))
            {
                throw new ConflictException(conflictMessage);
            }

            throw new InvalidOperationException(failureMessage);
        }

        return true;
    }
}

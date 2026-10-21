using Microsoft.AspNetCore.Identity;
using PersonalHub.Application.Exceptions;
using PersonalHub.Application.Modules.UserPreferences.Abstractions;
using PersonalHub.Application.Modules.UserPreferences.Contracts;
using PersonalHub.Infrastructure.Data.Identity;

namespace PersonalHub.Infrastructure.Repositories.UserPreferences;

public sealed class SqlUserPreferencesRepository(UserManager<PersonalHubUser> userManager) : IUserPreferencesRepository
{
    public async Task<ExamPreparationPreferencesResponse?> GetExamPreparationAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var user = await userManager.FindByIdAsync(userId.ToString());
        return user is null ? null : new ExamPreparationPreferencesResponse(user.ExamType, user.ExamTargetNet, user.ExamDate);
    }

    public async Task<bool> UpdateExamPreparationAsync(Guid userId, UpdateExamPreparationPreferencesRequest request, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var user = await userManager.FindByIdAsync(userId.ToString());
        if (user is null) return false;

        user.ExamType = request.ExamType;
        user.ExamTargetNet = request.TargetNet;
        user.ExamDate = request.ExamDate;
        var result = await userManager.UpdateAsync(user);
        if (!result.Succeeded)
        {
            if (result.Errors.Any(error => string.Equals(error.Code, nameof(IdentityErrorDescriber.ConcurrencyFailure), StringComparison.Ordinal)))
            {
                throw new ConflictException("Exam preparation preferences were modified concurrently.");
            }

            throw new InvalidOperationException("Exam preparation preferences could not be saved.");
        }

        return true;
    }

    public async Task<bool> UpdateTimeZoneAsync(Guid userId, string timeZoneId, CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var user = await userManager.FindByIdAsync(userId.ToString());
        if (user is null) return false;

        user.TimeZoneId = timeZoneId;
        var result = await userManager.UpdateAsync(user);
        if (!result.Succeeded)
        {
            if (result.Errors.Any(error => string.Equals(error.Code, nameof(IdentityErrorDescriber.ConcurrencyFailure), StringComparison.Ordinal)))
            {
                throw new ConflictException("User time zone was modified concurrently.");
            }

            throw new InvalidOperationException("User time zone could not be saved.");
        }

        return true;
    }
}

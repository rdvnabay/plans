using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Application.Contracts;
using PersonalHub.Modules.Sports.Infrastructure.Persistence;

namespace PersonalHub.Modules.Sports.Infrastructure.Repositories;

internal sealed class SqlSportsPreferencesRepository(SportsDbContext dbContext) : ISportsPreferencesRepository
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public async Task<SportsPreferencesResponse?> GetAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var preference = await dbContext.Preferences.SingleOrDefaultAsync(x => x.UserId == userId, cancellationToken);
        if (preference is null) return null;

        return string.IsNullOrWhiteSpace(preference.PreferencesJson)
            ? new SportsPreferencesResponse(null, [])
            : JsonSerializer.Deserialize<SportsPreferencesResponse>(preference.PreferencesJson, JsonOptions)
                ?? new SportsPreferencesResponse(null, []);
    }

    public async Task<bool> UpdateAsync(Guid userId, int? weeklyMinutesGoal, IReadOnlyCollection<SportPlanPreferenceResponse> plans, CancellationToken cancellationToken = default)
    {
        var preference = await dbContext.Preferences.SingleOrDefaultAsync(x => x.UserId == userId, cancellationToken);
        if (preference is null)
        {
            preference = new SportsUserPreference { UserId = userId };
            dbContext.Preferences.Add(preference);
        }

        preference.PreferencesJson = JsonSerializer.Serialize(
            new SportsPreferencesResponse(weeklyMinutesGoal, plans.ToList()),
            JsonOptions);
        return true;
    }
}

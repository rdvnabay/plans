using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Sports.Application.Abstractions;
using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Infrastructure.Repositories;

public sealed class SqlSportsPreferencesRepository(PersonalHubDbContext dbContext) : ISportsPreferencesRepository
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public async Task<SportsPreferencesResponse?> GetAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var user = await dbContext.Users.SingleOrDefaultAsync(user => user.Id == userId, cancellationToken);
        if (user is null) return null;

        return string.IsNullOrWhiteSpace(user.SportsPreferencesJson)
            ? new SportsPreferencesResponse(null, [])
            : JsonSerializer.Deserialize<SportsPreferencesResponse>(user.SportsPreferencesJson, JsonOptions)
                ?? new SportsPreferencesResponse(null, []);
    }

    public async Task<bool> UpdateAsync(Guid userId, int? weeklyMinutesGoal, IReadOnlyCollection<SportPlanPreferenceResponse> plans, CancellationToken cancellationToken = default)
    {
        var user = await dbContext.Users.SingleOrDefaultAsync(user => user.Id == userId, cancellationToken);
        if (user is null) return false;

        user.SportsPreferencesJson = JsonSerializer.Serialize(
            new SportsPreferencesResponse(weeklyMinutesGoal, plans.ToList()),
            JsonOptions);
        return true;
    }
}

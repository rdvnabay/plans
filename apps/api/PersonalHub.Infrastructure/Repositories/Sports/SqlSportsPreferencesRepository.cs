using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Sports.Abstractions;
using PersonalHub.Application.Modules.Sports.Contracts;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories.Sports;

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

    public async Task<bool> UpdateAsync(Guid userId, UpdateSportsPreferencesRequest request, CancellationToken cancellationToken = default)
    {
        var user = await dbContext.Users.SingleOrDefaultAsync(user => user.Id == userId, cancellationToken);
        if (user is null) return false;

        user.SportsPreferencesJson = JsonSerializer.Serialize(
            new SportsPreferencesResponse(request.WeeklyMinutesGoal, request.Plans),
            JsonOptions);
        return true;
    }
}

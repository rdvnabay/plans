using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Application.Time;
using PersonalHub.Modules.Users.Contracts;
using PersonalHub.Modules.Users.Infrastructure.Persistence;

namespace PersonalHub.Modules.Users.Infrastructure.Repositories;

public sealed class SqlUserTimeZoneProvider(UsersDbContext dbContext) : IUserTimeZoneProvider
{
    public async Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(userId, out var id))
        {
            return PersonalHubTime.DefaultTimeZoneId;
        }

        return await dbContext.UserPreferences.AsNoTracking()
            .Where(preferences => preferences.UserId == id)
            .Select(preferences => preferences.TimeZoneId)
            .FirstOrDefaultAsync(cancellationToken) ?? PersonalHubTime.DefaultTimeZoneId;
    }
}

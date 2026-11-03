using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Application.Time;
using PersonalHub.Modules.Users.Contracts;

namespace PersonalHub.Infrastructure.Data;

public sealed class SqlUserTimeZoneProvider(PersonalHubDbContext dbContext) : IUserTimeZoneProvider
{
    public async Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(userId, out var id))
            return PersonalHubTime.DefaultTimeZoneId;

        return await dbContext.Users.AsNoTracking()
            .Where(user => user.Id == id)
            .Select(user => user.TimeZoneId)
            .FirstOrDefaultAsync(cancellationToken) ?? PersonalHubTime.DefaultTimeZoneId;
    }
}

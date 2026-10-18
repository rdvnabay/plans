using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Abstractions;

namespace PersonalHub.Infrastructure.Data;

public sealed class SqlUserTimeZoneProvider(PersonalHubDbContext dbContext) : IUserTimeZoneProvider
{
    public async Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(userId, out var id))
            return "Europe/Istanbul";

        return await dbContext.Users.AsNoTracking()
            .Where(user => user.Id == id)
            .Select(user => user.TimeZoneId)
            .FirstOrDefaultAsync(cancellationToken) ?? "Europe/Istanbul";
    }
}

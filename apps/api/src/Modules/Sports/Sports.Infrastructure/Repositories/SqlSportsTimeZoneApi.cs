using PersonalHub.Modules.Sports.Contracts;
using PersonalHub.Modules.Users.Contracts;

namespace PersonalHub.Modules.Sports.Infrastructure.Repositories;

internal sealed class SqlSportsTimeZoneApi(IUserTimeZoneProvider provider) : ISportsTimeZoneApi
{
    public Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default) =>
        provider.GetTimeZoneIdAsync(userId, cancellationToken);
}

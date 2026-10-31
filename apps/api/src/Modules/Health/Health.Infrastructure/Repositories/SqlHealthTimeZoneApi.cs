using PersonalHub.Modules.Health.Contracts;
using PersonalHub.Modules.Users.Contracts;

namespace PersonalHub.Modules.Health.Infrastructure.Repositories;

internal sealed class SqlHealthTimeZoneApi(IUserTimeZoneProvider provider) : IHealthTimeZoneApi
{
    public Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default) =>
        provider.GetTimeZoneIdAsync(userId, cancellationToken);
}

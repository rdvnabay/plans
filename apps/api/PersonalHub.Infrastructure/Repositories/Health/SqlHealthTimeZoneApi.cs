using PersonalHub.Application.Abstractions;
using PersonalHub.Modules.Health.Contracts;

namespace PersonalHub.Infrastructure.Repositories.Health;

internal sealed class SqlHealthTimeZoneApi(IUserTimeZoneProvider provider) : IHealthTimeZoneApi
{
    public Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default) =>
        provider.GetTimeZoneIdAsync(userId, cancellationToken);
}

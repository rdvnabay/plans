using PersonalHub.Application.Abstractions;
using PersonalHub.Modules.Sports.Contracts;

namespace PersonalHub.Infrastructure.Repositories.Sports;

internal sealed class SqlSportsTimeZoneApi(IUserTimeZoneProvider provider) : ISportsTimeZoneApi
{
    public Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default) =>
        provider.GetTimeZoneIdAsync(userId, cancellationToken);
}

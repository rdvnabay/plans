using PersonalHub.Modules.StudySessions.Application.Abstractions;
using PersonalHub.Modules.Users.Contracts;

namespace PersonalHub.Infrastructure.Repositories.StudySessions;

internal sealed class StudySessionTimeZoneProvider(IUserTimeZoneProvider provider) : IStudySessionTimeZoneProvider
{
    public Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default) =>
        provider.GetTimeZoneIdAsync(userId, cancellationToken);
}

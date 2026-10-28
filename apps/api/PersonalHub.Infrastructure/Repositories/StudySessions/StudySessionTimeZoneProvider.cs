using PersonalHub.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Application.Abstractions;

namespace PersonalHub.Infrastructure.Repositories.StudySessions;

internal sealed class StudySessionTimeZoneProvider(IUserTimeZoneProvider provider) : IStudySessionTimeZoneProvider
{
    public Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default) =>
        provider.GetTimeZoneIdAsync(userId, cancellationToken);
}

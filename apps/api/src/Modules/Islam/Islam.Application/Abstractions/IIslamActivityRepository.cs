namespace PersonalHub.Modules.Islam.Application.Abstractions;

/// <summary>Islam's narrow port to legacy Activity persistence; implementations share the same unit of work.</summary>
public interface IIslamActivityRepository
{
    Task<IReadOnlyList<IslamActivitySession>> GetSessionsAsync(string userId, CancellationToken cancellationToken = default);
    void AddSession(IslamActivitySession session);
    Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default);
}

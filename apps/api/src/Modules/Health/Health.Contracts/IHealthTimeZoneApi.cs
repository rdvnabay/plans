namespace PersonalHub.Modules.Health.Contracts;

/// <summary>Provides the user's configured calendar time zone to Health.</summary>
public interface IHealthTimeZoneApi
{
    Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default);
}

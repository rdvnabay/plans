namespace PersonalHub.Modules.Sports.Contracts;

/// <summary>Provides the user's configured calendar time zone to Sports.</summary>
public interface ISportsTimeZoneApi
{
    Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default);
}

namespace PersonalHub.Modules.Users.Contracts;

/// <summary>The signed-in user's persisted IANA time zone, read by modules that need the user's local day.</summary>
public interface IUserTimeZoneProvider
{
    Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default);
}

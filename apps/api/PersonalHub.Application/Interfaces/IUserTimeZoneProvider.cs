namespace PersonalHub.Application.Interfaces;

public interface IUserTimeZoneProvider
{
    Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default);
}

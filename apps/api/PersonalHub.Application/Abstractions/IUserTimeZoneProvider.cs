namespace PersonalHub.Application.Abstractions;

public interface IUserTimeZoneProvider
{
    Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default);
}

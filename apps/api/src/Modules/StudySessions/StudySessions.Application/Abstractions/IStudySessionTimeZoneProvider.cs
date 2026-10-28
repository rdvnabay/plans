namespace PersonalHub.Modules.StudySessions.Application.Abstractions;

/// <summary>Kullanıcının kayıtlı saat dilimini sağlar; modül legacy Application'a bağlanmaz.</summary>
public interface IStudySessionTimeZoneProvider
{
    Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default);
}

namespace PersonalHub.Modules.Sports.Contracts;

/// <summary>Activity journal operations mirrored atomically with sports session writes.</summary>
public interface ISportsActivityApi
{
    void AddSportSession(string userId, Guid sessionId, string branch, int durationMinutes, string? notes, DateTime sessionDate, DateTime createdAt);
    Task SyncSportSessionAsync(string userId, Guid sessionId, string branch, int durationMinutes, string? notes, DateTime sessionDate, DateTime updatedAt, CancellationToken cancellationToken = default);
    Task RemoveSportSessionAsync(string userId, Guid sessionId, CancellationToken cancellationToken = default);
}

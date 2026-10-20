using System.Collections.Concurrent;
using PersonalHub.Application.Modules.Sports.Abstractions;
using PersonalHub.Domain.Sports;

namespace PersonalHub.Infrastructure.Repositories;

public class InMemorySportRepository : ISportRepository
{
    private readonly ConcurrentDictionary<Guid, SportSession> _sessions = new();
    private readonly ConcurrentDictionary<Guid, PersonalRecord> _records = new();

    public InMemorySportRepository()
    {
        // Seed Seanslar (Farklı branşlar & günler)
        var s1 = SportSession.Record("demo_user", "Koşu", 45, 6.2, 420,
            "Sabah tempolu koşu, nabız dengeliydi.", DateTime.UtcNow.AddDays(-1));
        var s2 = SportSession.Record("demo_user", "Fitness", 60, null, 380,
            "Üst vücut & omuz antrenmanı.", DateTime.UtcNow.AddDays(-2));
        var s3 = SportSession.Record("demo_user", "Yüzme", 40, 1.5, 310,
            "Serbest stil dayanıklılık.", DateTime.UtcNow.AddDays(-4));
        var s4 = SportSession.Record("demo_user", "Koşu", 55, 8.0, 530,
            "Hafta sonu uzun mesafe.", DateTime.UtcNow.AddDays(-6));

        _sessions.TryAdd(s1.Id, s1);
        _sessions.TryAdd(s2.Id, s2);
        _sessions.TryAdd(s3.Id, s3);
        _sessions.TryAdd(s4.Id, s4);

        // Seed Rekorlar
        var r1 = new PersonalRecord
        {
            UserId = "demo_user",
            Branch = "Koşu",
            Title = "En Uzun Koşu Mesafesi",
            Value = 8.0,
            Unit = PersonalRecord.DistanceUnit,
            AchievedAt = DateTime.UtcNow.AddDays(-6)
        };

        var r2 = new PersonalRecord
        {
            UserId = "demo_user",
            Branch = "Fitness",
            Title = "En Uzun Antrenman Süresi",
            Value = 60,
            Unit = "dk",
            AchievedAt = DateTime.UtcNow.AddDays(-2)
        };

        _records.TryAdd(r1.Id, r1);
        _records.TryAdd(r2.Id, r2);
    }

    public Task<IEnumerable<SportSession>> GetAllSessionsAsync(string userId, CancellationToken cancellationToken = default)
    {
        var result = _sessions.Values
            .Where(s => s.UserId == userId)
            .OrderByDescending(s => s.SessionDate)
            .AsEnumerable();
        return Task.FromResult(result);
    }

    public Task<SportSession?> GetSessionByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default)
    {
        _sessions.TryGetValue(id, out var session);
        return Task.FromResult(session?.UserId == userId ? session : null);
    }

    public Task AddSessionAsync(SportSession session, CancellationToken cancellationToken = default)
    {
        _sessions.TryAdd(session.Id, session);
        return Task.CompletedTask;
    }

    public Task UpdateSessionAsync(SportSession session, CancellationToken cancellationToken = default)
    {
        _sessions[session.Id] = session;
        return Task.CompletedTask;
    }

    public Task DeleteSessionAsync(Guid id, string userId, CancellationToken cancellationToken = default)
    {
        if (_sessions.TryGetValue(id, out var session) && session.UserId == userId)
            _sessions.TryRemove(id, out _);
        return Task.CompletedTask;
    }

    public Task<IEnumerable<PersonalRecord>> GetRecordsAsync(string userId, CancellationToken cancellationToken = default)
    {
        var result = _records.Values.Where(r => r.UserId == userId).AsEnumerable();
        return Task.FromResult(result);
    }

    public Task AddRecordAsync(PersonalRecord record, CancellationToken cancellationToken = default)
    {
        _records.TryAdd(record.Id, record);
        return Task.CompletedTask;
    }

    public Task UpdateRecordAsync(PersonalRecord record, CancellationToken cancellationToken = default)
    {
        _records[record.Id] = record;
        return Task.CompletedTask;
    }
}

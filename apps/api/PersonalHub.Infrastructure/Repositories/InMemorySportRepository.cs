using System.Collections.Concurrent;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Infrastructure.Repositories;

public class InMemorySportRepository : ISportRepository
{
    private readonly ConcurrentDictionary<Guid, SportSession> _sessions = new();
    private readonly ConcurrentDictionary<Guid, PersonalRecord> _records = new();

    public InMemorySportRepository()
    {
        // Seed Seanslar (Farklı branşlar & günler)
        var s1 = new SportSession
        {
            UserId = "demo_user",
            Branch = "Koşu",
            DurationMinutes = 45,
            DistanceKm = 6.2,
            CaloriesBurned = 420,
            Notes = "Sabah tempolu koşu, nabız dengeliydi.",
            SessionDate = DateTime.UtcNow.AddDays(-1)
        };

        var s2 = new SportSession
        {
            UserId = "demo_user",
            Branch = "Fitness",
            DurationMinutes = 60,
            CaloriesBurned = 380,
            Notes = "Üst vücut & omuz antrenmanı.",
            SessionDate = DateTime.UtcNow.AddDays(-2)
        };

        var s3 = new SportSession
        {
            UserId = "demo_user",
            Branch = "Yüzme",
            DurationMinutes = 40,
            DistanceKm = 1.5,
            CaloriesBurned = 310,
            Notes = "Serbest stil dayanıklılık.",
            SessionDate = DateTime.UtcNow.AddDays(-4)
        };

        var s4 = new SportSession
        {
            UserId = "demo_user",
            Branch = "Koşu",
            DurationMinutes = 55,
            DistanceKm = 8.0,
            CaloriesBurned = 530,
            Notes = "Hafta sonu uzun mesafe.",
            SessionDate = DateTime.UtcNow.AddDays(-6)
        };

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
            Unit = "km",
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

    public Task<SportSession?> GetSessionByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        _sessions.TryGetValue(id, out var session);
        return Task.FromResult(session);
    }

    public Task AddSessionAsync(SportSession session, CancellationToken cancellationToken = default)
    {
        _sessions.TryAdd(session.Id, session);
        return Task.CompletedTask;
    }

    public Task DeleteSessionAsync(Guid id, CancellationToken cancellationToken = default)
    {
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

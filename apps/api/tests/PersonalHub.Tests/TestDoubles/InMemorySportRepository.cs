using System.Collections.Concurrent;
using PersonalHub.Domain.Sports;
using PersonalHub.Modules.Sports.Application.Abstractions;

namespace PersonalHub.Tests.TestDoubles;

internal sealed class InMemorySportRepository : ISportRepository
{
    private readonly ConcurrentDictionary<SportSessionId, SportSession> _sessions = new();
    private readonly ConcurrentDictionary<PersonalRecordId, PersonalRecord> _records = new();

    public InMemorySportRepository()
    {
        var now = DateTime.UtcNow;

        // Seed Seanslar (Farklı branşlar & günler)
        var s1 = SportSession.Record(
            SportSessionId.New(),
            "demo_user",
            "Koşu",
            45,
            6.2,
            420,
            "Sabah tempolu koşu, nabız dengeliydi.",
            now.AddDays(-1),
            now);
        var s2 = SportSession.Record(
            SportSessionId.New(),
            "demo_user",
            "Fitness",
            60,
            null,
            380,
            "Üst vücut & omuz antrenmanı.",
            now.AddDays(-2),
            now);
        var s3 = SportSession.Record(
            SportSessionId.New(),
            "demo_user",
            "Yüzme",
            40,
            1.5,
            310,
            "Serbest stil dayanıklılık.",
            now.AddDays(-4),
            now);
        var s4 = SportSession.Record(
            SportSessionId.New(),
            "demo_user",
            "Koşu",
            55,
            8.0,
            530,
            "Hafta sonu uzun mesafe.",
            now.AddDays(-6),
            now);

        _sessions.TryAdd(s1.Id, s1);
        _sessions.TryAdd(s2.Id, s2);
        _sessions.TryAdd(s3.Id, s3);
        _sessions.TryAdd(s4.Id, s4);

        // Seed Rekorlar
        var r1 = PersonalRecord.ForDistance(
            PersonalRecordId.New(),
            "demo_user",
            "Koşu",
            8.0,
            now.AddDays(-6));

        var r2 = PersonalRecord.Create(
            PersonalRecordId.New(),
            "demo_user",
            "Fitness",
            "En Uzun Antrenman Süresi",
            60,
            "dk",
            now.AddDays(-2));

        _records.TryAdd(r1.Id, r1);
        _records.TryAdd(r2.Id, r2);
    }

    public Task<IEnumerable<SportSession>> GetAllSessionsAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        var result = _sessions.Values
            .Where(s => s.UserId == userId)
            .OrderByDescending(s => s.SessionDate)
            .AsEnumerable();
        return Task.FromResult(result);
    }

    public Task<SportSession?> GetSessionByIdAsync(
        SportSessionId id,
        string userId,
        CancellationToken cancellationToken = default)
    {
        _sessions.TryGetValue(id, out var session);
        return Task.FromResult(session?.UserId == userId ? session : null);
    }

    public void AddSession(SportSession session) => _sessions.TryAdd(session.Id, session);

    public void RemoveSession(SportSession session) => _sessions.TryRemove(session.Id, out _);

    public Task<IEnumerable<PersonalRecord>> GetRecordsAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        var result = _records.Values.Where(r => r.UserId == userId).AsEnumerable();
        return Task.FromResult(result);
    }

    public Task<PersonalRecord?> GetDistanceRecordAsync(
        string userId,
        string branch,
        CancellationToken cancellationToken = default)
    {
        var record = _records.Values
            .Where(r => string.Equals(r.UserId, userId, StringComparison.Ordinal)
                && string.Equals(r.Branch, branch, StringComparison.Ordinal)
                && string.Equals(r.Unit, PersonalRecord.DistanceUnit, StringComparison.Ordinal))
            .MaxBy(r => r.AchievedAt);
        return Task.FromResult(record);
    }

    public void AddRecord(PersonalRecord record) => _records.TryAdd(record.Id, record);
}

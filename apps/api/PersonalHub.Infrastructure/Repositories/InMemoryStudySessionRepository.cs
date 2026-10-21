using System.Collections.Concurrent;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Activity.Contracts;
using PersonalHub.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Infrastructure.Repositories;

public class InMemoryStudySessionRepository : IStudySessionRepository
{
    private readonly ConcurrentDictionary<Guid, StudySession> _sessions = new();

    public InMemoryStudySessionRepository()
    {
        SeedSessions();
    }

    public Task<IEnumerable<StudySession>> GetAllAsync(string userId, CancellationToken cancellationToken = default)
    {
        var result = _sessions.Values.Where(s => s.UserId == userId).OrderByDescending(s => s.CreatedAt).AsEnumerable();
        return Task.FromResult(result);
    }

    public async Task<IEnumerable<StudySession>> GetBetweenAsync(string userId, DateTime fromUtc, DateTime toUtc, CancellationToken cancellationToken = default) =>
        (await GetAllAsync(userId, cancellationToken))
            .Where(session => session.CreatedAt >= fromUtc && session.CreatedAt < toUtc)
            .OrderBy(session => session.CreatedAt);

    public async Task<IEnumerable<StudySession>> GetByModuleAsync(string userId, PersonalHub.Domain.SharedKernel.ModuleType moduleType, CancellationToken cancellationToken = default) =>
        (await GetAllAsync(userId, cancellationToken)).Where(session => session.ModuleType == moduleType);

    public async Task<IEnumerable<StudySession>> GetByModuleSinceAsync(
        string userId,
        PersonalHub.Domain.SharedKernel.ModuleType moduleType,
        DateTime sinceUtc,
        CancellationToken cancellationToken = default) =>
        (await GetByModuleAsync(userId, moduleType, cancellationToken))
            .Where(session => session.CreatedAt >= sinceUtc);

    public async Task<StudySessionDashboardData> GetDashboardDataAsync(
        string userId,
        DateTime weekStartUtc,
        DateTime trendStartUtc,
        DateTime trendEndUtc,
        CancellationToken cancellationToken = default)
    {
        var sessions = (await GetAllAsync(userId, cancellationToken)).ToList();
        var moduleSummaries = sessions
            .GroupBy(session => session.ModuleType)
            .Select(group => new StudySessionModuleSummary(
                group.Key,
                group.Sum(session => session.DurationMinutes),
                group.Count()))
            .ToList();

        return new StudySessionDashboardData(
            moduleSummaries,
            sessions.Take(10).ToList(),
            sessions.Where(session => session.CreatedAt >= trendStartUtc && session.CreatedAt < trendEndUtc).ToList(),
            sessions.Select(session => session.CreatedAt).ToList(),
            sessions.Where(session => session.CreatedAt >= weekStartUtc).Sum(session => session.DurationMinutes));
    }

    public Task AddAsync(StudySession session, CancellationToken cancellationToken = default)
    {
        _sessions.TryAdd(session.Id, session);
        return Task.CompletedTask;
    }

    public void Add(StudySession session) => _sessions.TryAdd(session.Id, session);

    public void Remove(StudySession session) => _sessions.TryRemove(session.Id, out _);

    public Task<StudySession?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default)
    {
        var session = _sessions.TryGetValue(id, out var found) && found.UserId == userId ? found : null;
        return Task.FromResult(session);
    }

    public Task<StudySession?> GetBySourceAsync(string userId, Guid sourceRecordId, CancellationToken cancellationToken = default) =>
        Task.FromResult(_sessions.Values.FirstOrDefault(session => session.UserId == userId && session.SourceRecordId == sourceRecordId));

    public Task<List<StudySession>> GetReadingsAsync(string userId, string bookId, int readingCycleNumber, CancellationToken cancellationToken = default) =>
        Task.FromResult(_sessions.Values
            .Where(session => string.Equals(session.UserId, userId, StringComparison.Ordinal)
                && session.ModuleType == ModuleType.Library
                && string.Equals(session.SubjectId, bookId, StringComparison.Ordinal)
                && (session.ReadingCycleNumber ?? 1) == readingCycleNumber)
            .OrderBy(session => session.CreatedAt)
            .ToList());

    public async Task<StudySession?> GetLatestReadingAsync(string userId, string bookId, int readingCycleNumber, CancellationToken cancellationToken = default) =>
        (await GetByModuleAsync(userId, ModuleType.Library, cancellationToken))
            .Where(session => string.Equals(session.SubjectId, bookId, StringComparison.Ordinal)
                && (session.ReadingCycleNumber ?? 1) == readingCycleNumber)
            .MaxBy(session => session.CreatedAt);

    public Task UpdateEntryAsync(StudySession session, string userId, CancellationToken cancellationToken = default)
    {
        if (!_sessions.TryGetValue(session.Id, out var existing) || !string.Equals(existing.UserId, userId, StringComparison.Ordinal))
            throw new KeyNotFoundException($"Study session not found: {session.Id}");
        existing.CreatedAt = session.CreatedAt;
        existing.DurationMinutes = session.DurationMinutes;
        existing.UpdatedAt = session.UpdatedAt;
        return Task.CompletedTask;
    }

    public Task UpdateAsync(StudySession session, string userId, CancellationToken cancellationToken = default)
    {
        if (_sessions.TryGetValue(session.Id, out var existing) && existing.UserId == userId)
        {
            if (existing.ModuleType == ModuleType.Library)
                existing.UpdateReadingProgress(session.StartPage ?? 0, session.EndPage ?? 0, session.Notes, session.UpdatedAt);
            else if (existing.ModuleType == ModuleType.Sports)
                existing.MirrorSport(session.SourceRecordId ?? existing.SourceRecordId ?? Guid.Empty, session.SubjectId,
                    session.DurationMinutes, session.Notes, session.CreatedAt, session.UpdatedAt);
            else
                existing.UpdateExamResults(session.DurationMinutes, session.CorrectCount ?? 0, session.IncorrectCount ?? 0,
                    session.EmptyCount ?? 0, session.Notes, session.UpdatedAt);
        }
        return Task.CompletedTask;
    }

    public Task DeleteAsync(Guid id, string userId, CancellationToken cancellationToken = default)
    {
        if (_sessions.TryGetValue(id, out var session) && session.UserId == userId)
            _sessions.TryRemove(id, out _);
        return Task.CompletedTask;
    }

    private void SeedSessions()
    {
        var now = DateTime.UtcNow;
        var initial = new List<StudySession>
        {
            // Bugün
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "mat_temel", SubjectName = "Matematik: Temel Kavramlar", DurationMinutes = 45, CorrectCount = 28, IncorrectCount = 4, TotalCount = 32, CreatedAt = now.AddHours(-2) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Tech, SubjectId = "py_dsa", SubjectName = "Veri Yapıları & Algoritmik Düşünce", DurationMinutes = 60, CreatedAt = now.AddHours(-4) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Library, SubjectId = "book_atomic", SubjectName = "Atomik Alışkanlıklar", DurationMinutes = 30, Notes = "Alışkanlık döngüsü ve ipucu sistemi", CreatedAt = now.AddHours(-7) },

            // Dün (1 gün önce)
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "tur_paragraf", SubjectName = "Türkçe: Paragrafta Anlam", DurationMinutes = 40, CorrectCount = 24, IncorrectCount = 4, TotalCount = 28, CreatedAt = now.AddDays(-1).AddHours(2) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Sports, SubjectId = "Koşu", SubjectName = "Koşu Seansı", DurationMinutes = 35, Notes = "5 km tempolu koşu", CreatedAt = now.AddDays(-1).AddHours(4) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Islam, SubjectId = "quran_tecvid", SubjectName = "Tecvid Kuralları & Mahreç", DurationMinutes = 25, CreatedAt = now.AddDays(-1).AddHours(6) },

            // 2 gün önce
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "mat_bolme", SubjectName = "Matematik: Bölme & EBOB-EKOK", DurationMinutes = 50, CorrectCount = 22, IncorrectCount = 6, TotalCount = 28, CreatedAt = now.AddDays(-2) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Language, SubjectId = "en", SubjectName = "EN - flashcards", DurationMinutes = 20, CreatedAt = now.AddDays(-2).AddHours(3) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Tech, SubjectId = "math_linear", SubjectName = "Lineer Cebir: Vektörler & Matrisler", DurationMinutes = 75, CreatedAt = now.AddDays(-2).AddHours(5) },

            // 3 gün önce
            new() { UserId = "demo_user", ModuleType = ModuleType.Library, SubjectId = "book_clean", SubjectName = "Clean Code", DurationMinutes = 45, CreatedAt = now.AddDays(-3) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Sports, SubjectId = "Fitness", SubjectName = "Fitness Seansı", DurationMinutes = 55, CreatedAt = now.AddDays(-3).AddHours(2) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "fen_kuvvet", SubjectName = "Fen: Fizik Kuvvet & Hareket", DurationMinutes = 40, CorrectCount = 18, IncorrectCount = 6, TotalCount = 24, CreatedAt = now.AddDays(-3).AddHours(4) },

            // 4 gün önce
            new() { UserId = "demo_user", ModuleType = ModuleType.Islam, SubjectId = "fiqh_namaz", SubjectName = "Fıkıh: Namazın Şartları", DurationMinutes = 30, CreatedAt = now.AddDays(-4) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Language, SubjectId = "de", SubjectName = "DE - reading", DurationMinutes = 25, CreatedAt = now.AddDays(-4).AddHours(3) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "mat_rasyonel", SubjectName = "Matematik: Rasyonel Sayılar", DurationMinutes = 60, CorrectCount = 34, IncorrectCount = 2, TotalCount = 36, CreatedAt = now.AddDays(-4).AddHours(5) },

            // 5 gün önce
            new() { UserId = "demo_user", ModuleType = ModuleType.Tech, SubjectId = "ml_reg", SubjectName = "Lineer & Lojistik Regresyon", DurationMinutes = 90, CreatedAt = now.AddDays(-5) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Sports, SubjectId = "Yüzme", SubjectName = "Yüzme Seansı", DurationMinutes = 40, CreatedAt = now.AddDays(-5).AddHours(2) },

            // 6 gün önce
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "tur_dilbilgisi", SubjectName = "Türkçe: Dil Bilgisi", DurationMinutes = 45, CorrectCount = 26, IncorrectCount = 4, TotalCount = 30, CreatedAt = now.AddDays(-6) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Library, SubjectId = "book_atomic", SubjectName = "Atomik Alışkanlıklar", DurationMinutes = 35, CreatedAt = now.AddDays(-6).AddHours(3) },

            // Daha önceki haftalar
            new() { UserId = "demo_user", ModuleType = ModuleType.Tech, SubjectId = "py_syntax", SubjectName = "Python Sözdizimi", DurationMinutes = 120, CreatedAt = now.AddDays(-14) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Sports, SubjectId = "Koşu", SubjectName = "Koşu Seansı", DurationMinutes = 45, CreatedAt = now.AddDays(-16) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Islam, SubjectId = "sirah_mekke", SubjectName = "Siyer: Mekke Dönemi", DurationMinutes = 40, CreatedAt = now.AddDays(-20) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "ayt_trigo", SubjectName = "İleri Matematik: Trigonometri", DurationMinutes = 75, CorrectCount = 20, IncorrectCount = 10, TotalCount = 30, CreatedAt = now.AddDays(-25) }
        };

        foreach (var s in initial)
        {
            _sessions.TryAdd(s.Id, s);
        }
    }
}

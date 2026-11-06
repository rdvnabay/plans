using System.Collections.Concurrent;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Modules.StudySessions.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Application.Contracts;

namespace PersonalHub.Tests.TestDoubles;

public class InMemoryStudySessionRepository : IStudySessionRepository, IStudySessionStore
{
    private readonly ConcurrentDictionary<StudySessionId, StudySession> _sessions = new();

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

    public async Task<IEnumerable<StudySession>> GetByModuleAsync(string userId, PersonalHub.BuildingBlocks.Domain.SharedKernel.ModuleType moduleType, CancellationToken cancellationToken = default) =>
        (await GetAllAsync(userId, cancellationToken)).Where(session => session.ModuleType == moduleType);

    public async Task<IEnumerable<StudySession>> GetByModuleSinceAsync(
        string userId,
        PersonalHub.BuildingBlocks.Domain.SharedKernel.ModuleType moduleType,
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

    public void Add(StudySession session) => _sessions.TryAdd(session.Id, session);

    public void Remove(StudySession session) => _sessions.TryRemove(session.Id, out _);

    public Task<StudySession?> GetByIdAsync(StudySessionId id, string userId, CancellationToken cancellationToken = default)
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

    private void SeedSessions()
    {
        var now = DateTime.UtcNow;
        var initial = new List<StudySession>
        {
            // Bugün
            SeedSession("demo_user", ModuleType.Exam, "mat_temel", "Matematik: Temel Kavramlar", 45, now.AddHours(-2), correctCount: 28, incorrectCount: 4, totalCount: 32),
            SeedSession("demo_user", ModuleType.Tech, "py_dsa", "Veri Yapıları & Algoritmik Düşünce", 60, now.AddHours(-4)),
            SeedSession("demo_user", ModuleType.Library, "book_atomic", "Atomik Alışkanlıklar", 30, now.AddHours(-7), notes: "Alışkanlık döngüsü ve ipucu sistemi"),

            // Dün (1 gün önce)
            SeedSession("demo_user", ModuleType.Exam, "tur_paragraf", "Türkçe: Paragrafta Anlam", 40, now.AddDays(-1).AddHours(2), correctCount: 24, incorrectCount: 4, totalCount: 28),
            SeedSession("demo_user", ModuleType.Sports, "Koşu", "Koşu Seansı", 35, now.AddDays(-1).AddHours(4), notes: "5 km tempolu koşu"),
            SeedSession("demo_user", ModuleType.Islam, "quran_tecvid", "Tecvid Kuralları & Mahreç", 25, now.AddDays(-1).AddHours(6)),

            // 2 gün önce
            SeedSession("demo_user", ModuleType.Exam, "mat_bolme", "Matematik: Bölme & EBOB-EKOK", 50, now.AddDays(-2), correctCount: 22, incorrectCount: 6, totalCount: 28),
            SeedSession("demo_user", ModuleType.Language, "en", "EN - flashcards", 20, now.AddDays(-2).AddHours(3)),
            SeedSession("demo_user", ModuleType.Tech, "math_linear", "Lineer Cebir: Vektörler & Matrisler", 75, now.AddDays(-2).AddHours(5)),

            // 3 gün önce
            SeedSession("demo_user", ModuleType.Library, "book_clean", "Clean Code", 45, now.AddDays(-3)),
            SeedSession("demo_user", ModuleType.Sports, "Fitness", "Fitness Seansı", 55, now.AddDays(-3).AddHours(2)),
            SeedSession("demo_user", ModuleType.Exam, "fen_kuvvet", "Fen: Fizik Kuvvet & Hareket", 40, now.AddDays(-3).AddHours(4), correctCount: 18, incorrectCount: 6, totalCount: 24),

            // 4 gün önce
            SeedSession("demo_user", ModuleType.Islam, "fiqh_namaz", "Fıkıh: Namazın Şartları", 30, now.AddDays(-4)),
            SeedSession("demo_user", ModuleType.Language, "de", "DE - reading", 25, now.AddDays(-4).AddHours(3)),
            SeedSession("demo_user", ModuleType.Exam, "mat_rasyonel", "Matematik: Rasyonel Sayılar", 60, now.AddDays(-4).AddHours(5), correctCount: 34, incorrectCount: 2, totalCount: 36),

            // 5 gün önce
            SeedSession("demo_user", ModuleType.Tech, "ml_reg", "Lineer & Lojistik Regresyon", 90, now.AddDays(-5)),
            SeedSession("demo_user", ModuleType.Sports, "Yüzme", "Yüzme Seansı", 40, now.AddDays(-5).AddHours(2)),

            // 6 gün önce
            SeedSession("demo_user", ModuleType.Exam, "tur_dilbilgisi", "Türkçe: Dil Bilgisi", 45, now.AddDays(-6), correctCount: 26, incorrectCount: 4, totalCount: 30),
            SeedSession("demo_user", ModuleType.Library, "book_atomic", "Atomik Alışkanlıklar", 35, now.AddDays(-6).AddHours(3)),

            // Daha önceki haftalar
            SeedSession("demo_user", ModuleType.Tech, "py_syntax", "Python Sözdizimi", 120, now.AddDays(-14)),
            SeedSession("demo_user", ModuleType.Sports, "Koşu", "Koşu Seansı", 45, now.AddDays(-16)),
            SeedSession("demo_user", ModuleType.Islam, "sirah_mekke", "Siyer: Mekke Dönemi", 40, now.AddDays(-20)),
            SeedSession("demo_user", ModuleType.Exam, "ayt_trigo", "İleri Matematik: Trigonometri", 75, now.AddDays(-25), correctCount: 20, incorrectCount: 10, totalCount: 30)
        };

        foreach (var s in initial)
        {
            _sessions.TryAdd(s.Id, s);
        }
    }

    private static StudySession SeedSession(
        string userId,
        ModuleType moduleType,
        string subjectId,
        string subjectName,
        int durationMinutes,
        DateTime createdAt,
        int? correctCount = null,
        int? incorrectCount = null,
        int? totalCount = null,
        string? notes = null) =>
        StudySession.Create(
            StudySessionId.New(),
            userId,
            moduleType,
            subjectId,
            subjectName,
            durationMinutes,
            createdAt,
            correctCount: correctCount,
            incorrectCount: incorrectCount,
            totalCount: totalCount,
            notes: notes);
}

using System.Collections.Concurrent;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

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

    public Task<StudySession?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        _sessions.TryGetValue(id, out var session);
        return Task.FromResult(session);
    }

    public Task AddAsync(StudySession session, CancellationToken cancellationToken = default)
    {
        _sessions.TryAdd(session.Id, session);
        return Task.CompletedTask;
    }

    private void SeedSessions()
    {
        var now = DateTime.UtcNow;
        // Demo kullanıcısı için geçmişe dönük zengin çalışma ve soru net istatistikleri
        var initial = new List<StudySession>
        {
            // Bugün
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "mat_temel", SubjectName = "Temel Kavramlar & Sayılar", DurationMinutes = 45, CorrectCount = 28, IncorrectCount = 4, TotalCount = 32, CreatedAt = now.AddHours(-2) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "tur_paragraf", SubjectName = "Paragrafta Anlam & Ana Fikir", DurationMinutes = 35, CorrectCount = 25, IncorrectCount = 5, TotalCount = 30, CreatedAt = now.AddHours(-5) },

            // Dün (1 gün önce)
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "mat_bolme", SubjectName = "Bölme & EBOB-EKOK", DurationMinutes = 50, CorrectCount = 22, IncorrectCount = 6, TotalCount = 28, CreatedAt = now.AddDays(-1).AddHours(3) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "fen_kuvvet", SubjectName = "Fizik: Kuvvet & Hareket", DurationMinutes = 40, CorrectCount = 18, IncorrectCount = 6, TotalCount = 24, CreatedAt = now.AddDays(-1).AddHours(5) },

            // 2 gün önce
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "mat_rasyonel", SubjectName = "Rasyonel Sayılar", DurationMinutes = 60, CorrectCount = 34, IncorrectCount = 2, TotalCount = 36, CreatedAt = now.AddDays(-2) },

            // 3 gün önce
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "tur_dilbilgisi", SubjectName = "Dil Bilgisi Temelleri", DurationMinutes = 45, CorrectCount = 26, IncorrectCount = 4, TotalCount = 30, CreatedAt = now.AddDays(-3) },

            // 4 gün önce
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "mat_problem", SubjectName = "Sayı & Kesir Problemleri", DurationMinutes = 55, CorrectCount = 19, IncorrectCount = 9, TotalCount = 28, CreatedAt = now.AddDays(-4) },

            // 5 gün önce
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "fen_madde", SubjectName = "Kimya: Maddenin Halleri", DurationMinutes = 35, CorrectCount = 16, IncorrectCount = 4, TotalCount = 20, CreatedAt = now.AddDays(-5) },

            // 6 gün önce
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "tur_sozcuk", SubjectName = "Sözcükte Anlam", DurationMinutes = 30, CorrectCount = 22, IncorrectCount = 3, TotalCount = 25, CreatedAt = now.AddDays(-6) },

            // Geçen haftalar (Aylık ve Yıllık grafikler için)
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "mat_temel", SubjectName = "Temel Kavramlar & Sayılar", DurationMinutes = 90, CorrectCount = 45, IncorrectCount = 5, TotalCount = 50, CreatedAt = now.AddDays(-12) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "ayt_fonk", SubjectName = "Fonksiyonlar & Grafikler", DurationMinutes = 80, CorrectCount = 24, IncorrectCount = 8, TotalCount = 32, CreatedAt = now.AddDays(-18) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "ayt_trigo", SubjectName = "Trigonometri", DurationMinutes = 75, CorrectCount = 20, IncorrectCount = 10, TotalCount = 30, CreatedAt = now.AddDays(-25) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "mat_hiz", SubjectName = "Hız & Hareket Problemleri", DurationMinutes = 60, CorrectCount = 22, IncorrectCount = 6, TotalCount = 28, CreatedAt = now.AddDays(-35) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "ayt_polinom", SubjectName = "Polinomlar & 2. Derece Denklemler", DurationMinutes = 70, CorrectCount = 28, IncorrectCount = 4, TotalCount = 32, CreatedAt = now.AddDays(-50) },
            new() { UserId = "demo_user", ModuleType = ModuleType.Exam, SubjectId = "fen_hucre", SubjectName = "Biyoloji: Hücre & Organeller", DurationMinutes = 45, CorrectCount = 25, IncorrectCount = 5, TotalCount = 30, CreatedAt = now.AddDays(-70) },
        };

        foreach (var s in initial)
        {
            _sessions.TryAdd(s.Id, s);
        }
    }
}

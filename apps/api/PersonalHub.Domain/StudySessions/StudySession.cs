using PersonalHub.Domain.SharedKernel;

namespace PersonalHub.Domain.StudySessions;

public class StudySession
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public ModuleType ModuleType { get; set; }
    public string SubjectId { get; set; } = string.Empty;
    public string SubjectName { get; set; } = string.Empty;
    public int DurationMinutes { get; set; }
    public int? CorrectCount { get; set; }
    public int? IncorrectCount { get; set; }
    public int? EmptyCount { get; set; }
    public int? TotalCount { get; set; }
    public int? StartPage { get; set; }
    public int? EndPage { get; set; }
    public int? ReadingCycleNumber { get; set; }
    public string? Notes { get; set; }
    /// <summary>
    /// Bu günlük kaydının yansıttığı alan kaydı (ör. spor seansının kimliği); alan kaydı güncellenince ya da
    /// silinince günlük kaydı bununla bulunur. Kendi başına girilen kayıtlarda (sınav, dil…) boştur.
    /// </summary>
    public Guid? SourceRecordId { get; set; }
    /// <summary>Bu kaydın karşıladığı günlük plan bloğu (mobil "Tamamla" ya da eşleşme önerisiyle); yoksa plansız kayıttır.</summary>
    public Guid? PlanBlockId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public void UpdateExamResults(
        int durationMinutes,
        int correctCount,
        int incorrectCount,
        int emptyCount,
        string? notes,
        DateTime updatedAt)
    {
        if (ModuleType != ModuleType.Exam)
            throw new InvalidOperationException("Only exam study sessions can update question results.");
        if (durationMinutes < 0)
            throw new ArgumentOutOfRangeException(nameof(durationMinutes));
        if (correctCount < 0 || incorrectCount < 0 || emptyCount < 0)
            throw new ArgumentOutOfRangeException(nameof(correctCount), "Question counts cannot be negative.");

        DurationMinutes = durationMinutes;
        CorrectCount = correctCount;
        IncorrectCount = incorrectCount;
        EmptyCount = emptyCount;
        TotalCount = correctCount + incorrectCount + emptyCount;
        Notes = string.IsNullOrWhiteSpace(notes) ? null : notes.Trim();
        UpdatedAt = updatedAt;
    }

    /// <summary>Spor seansının günlükteki yansıması; zaman antrenman tarihidir (kaydın girildiği an değil).</summary>
    public static StudySession ForSport(
        string userId,
        Guid sportSessionId,
        string branch,
        int durationMinutes,
        string? notes,
        DateTime sessionDate,
        DateTime now)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        var session = new StudySession { UserId = userId, ModuleType = ModuleType.Sports };
        session.MirrorSport(sportSessionId, branch, durationMinutes, notes, sessionDate, now);
        return session;
    }

    /// <summary>Spor seansı değişince günlükteki yansımasını eşitler (branş, süre, not, antrenman zamanı).</summary>
    public void MirrorSport(Guid sportSessionId, string branch, int durationMinutes, string? notes, DateTime sessionDate, DateTime updatedAt)
    {
        if (ModuleType != ModuleType.Sports)
            throw new InvalidOperationException("Only sports activity entries can mirror a sport session.");
        if (sportSessionId == Guid.Empty) throw new ArgumentException("Sport session ID is required.", nameof(sportSessionId));
        ArgumentException.ThrowIfNullOrWhiteSpace(branch);
        if (durationMinutes < 0) throw new ArgumentOutOfRangeException(nameof(durationMinutes));

        SourceRecordId = sportSessionId;
        SubjectId = branch.Trim();
        SubjectName = $"{branch.Trim()} Seansı";
        DurationMinutes = durationMinutes;
        Notes = string.IsNullOrWhiteSpace(notes) ? null : notes.Trim();
        CreatedAt = sessionDate;
        UpdatedAt = updatedAt;
    }

    public void UpdateReadingProgress(int startPage, int endPage, string? notes, DateTime updatedAt)
    {
        if (ModuleType != ModuleType.Library)
            throw new InvalidOperationException("Only library sessions can update reading progress.");
        if (startPage < 0 || endPage < startPage)
            throw new ArgumentOutOfRangeException(nameof(endPage), "Reading page range is invalid.");

        DurationMinutes = 0;
        StartPage = startPage;
        EndPage = endPage;
        Notes = string.IsNullOrWhiteSpace(notes) ? null : notes.Trim();
        UpdatedAt = updatedAt;
    }
}

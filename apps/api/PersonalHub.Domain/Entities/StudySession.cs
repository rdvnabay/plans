using PersonalHub.Domain.Enums;

namespace PersonalHub.Domain.Entities;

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

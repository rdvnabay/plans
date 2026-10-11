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
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

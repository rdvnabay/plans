namespace PersonalHub.Domain.Entities;

public class Goal
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public string ModuleKey { get; set; } = string.Empty;   // "exam","library","sports",...
    public string ModuleName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string PeriodType { get; set; } = "weekly";      // "weekly" | "monthly"
    public int TargetMinutes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

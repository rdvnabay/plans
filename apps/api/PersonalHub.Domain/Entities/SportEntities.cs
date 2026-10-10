namespace PersonalHub.Domain.Entities;

public class SportSession
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public string Branch { get; set; } = string.Empty; // Koşu, Fitness, Yüzme, vb.
    public int DurationMinutes { get; set; }
    public double? DistanceKm { get; set; }
    public int? CaloriesBurned { get; set; }
    public string? Notes { get; set; }
    public DateTime SessionDate { get; set; } = DateTime.UtcNow;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class PersonalRecord
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public string Branch { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty; // En Uzun Koşu, En Yüksek Süre
    public double Value { get; set; }
    public string Unit { get; set; } = string.Empty;  // km, dk, kg
    public DateTime AchievedAt { get; set; } = DateTime.UtcNow;
}

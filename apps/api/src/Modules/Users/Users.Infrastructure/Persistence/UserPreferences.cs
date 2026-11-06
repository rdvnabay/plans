using PersonalHub.BuildingBlocks.Application.Time;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Modules.Users.Infrastructure.Persistence;

public sealed class UserPreferences
{
    public Guid UserId { get; set; }
    public string TimeZoneId { get; set; } = PersonalHubTime.DefaultTimeZoneId;
    public string ExamType { get; set; } = ExamTypeKeys.Tyt;
    public decimal? ExamTargetNet { get; set; }
    public DateOnly? ExamDate { get; set; }
    public string? EnabledModuleKeysJson { get; set; }
    public byte[]? RowVersion { get; set; }
}

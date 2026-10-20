using Microsoft.AspNetCore.Identity;
using PersonalHub.Domain.Exams;

namespace PersonalHub.Infrastructure.Data.Identity;

public sealed class PersonalHubUser : IdentityUser<Guid>
{
    public string TimeZoneId { get; set; } = "Europe/Istanbul";
    public string ExamType { get; set; } = ExamTypeKeys.Tyt;
    public decimal? ExamTargetNet { get; set; }
    public DateOnly? ExamDate { get; set; }
    public string? EnabledModuleKeysJson { get; set; }
}

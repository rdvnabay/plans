using Microsoft.AspNetCore.Identity;

namespace PersonalHub.Infrastructure.Data.Identity;

public sealed class PersonalHubUser : IdentityUser<Guid>
{
    public string TimeZoneId { get; set; } = "Europe/Istanbul";
    public string ExamType { get; set; } = "tyt";
    public decimal? ExamTargetNet { get; set; }
    public DateOnly? ExamDate { get; set; }
    public string? EnabledModuleKeysJson { get; set; }
}

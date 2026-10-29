using Microsoft.AspNetCore.Identity;
using PersonalHub.BuildingBlocks.Application.Time;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Infrastructure.Data.Identity;

public sealed class PersonalHubUser : IdentityUser<Guid>
{
    public string TimeZoneId { get; set; } = PersonalHubTime.DefaultTimeZoneId;
    public string ExamType { get; set; } = ExamTypeKeys.Tyt;
    public decimal? ExamTargetNet { get; set; }
    public DateOnly? ExamDate { get; set; }
    public string? EnabledModuleKeysJson { get; set; }
    public string? SportsPreferencesJson { get; set; }
}

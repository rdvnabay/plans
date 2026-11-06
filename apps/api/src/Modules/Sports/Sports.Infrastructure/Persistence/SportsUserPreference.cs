namespace PersonalHub.Modules.Sports.Infrastructure.Persistence;

internal sealed class SportsUserPreference
{
    public Guid UserId { get; set; }
    public string? PreferencesJson { get; set; }
}

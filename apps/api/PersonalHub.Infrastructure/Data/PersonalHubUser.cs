using Microsoft.AspNetCore.Identity;

namespace PersonalHub.Infrastructure.Data;

public sealed class PersonalHubUser : IdentityUser<Guid>
{
    public string TimeZoneId { get; set; } = "Europe/Istanbul";
}

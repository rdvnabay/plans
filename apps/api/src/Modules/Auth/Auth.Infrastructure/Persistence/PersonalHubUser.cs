using Microsoft.AspNetCore.Identity;

namespace PersonalHub.Modules.Auth.Infrastructure.Persistence;

public sealed class PersonalHubUser : IdentityUser<Guid>
{
}

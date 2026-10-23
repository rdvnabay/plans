using System.Text;
using PersonalHub.Api.Identity.Auth.Email;

namespace PersonalHub.Api.Identity.Auth;

public sealed class AuthOptions
{
    public const string SectionName = "Auth";

    public JwtOptions Jwt { get; set; } = new();
    public RefreshTokenOptions RefreshTokens { get; set; } = new();
    public GoogleAuthOptions Google { get; set; } = new();
    public AccountEmailOptions Email { get; set; } = new();

    /// <summary>
    /// E-mail addresses granted the Administrator role at startup. A role is only granted when the account's
    /// e-mail is confirmed (e.g. via Google), so registering someone else's address never yields admin rights.
    /// </summary>
    public string[] AdministratorEmails { get; set; } = [];

    /// <summary>Per-IP budget for login/register/Google within a 10-minute sliding window.</summary>
    public int CredentialsPermitLimit { get; set; } = 20;

    /// <summary>Per-IP budget for refresh/logout within a 10-minute sliding window.</summary>
    public int TokenPermitLimit { get; set; } = 60;
}

public sealed class JwtOptions
{
    public string Issuer { get; set; } = "personalhub-api";
    public string Audience { get; set; } = "personalhub-clients";

    /// <summary>HMAC-SHA256 key, at least 32 bytes. Supply via user-secrets / environment (Auth__Jwt__SigningKey).</summary>
    public string? SigningKey { get; set; }

    public int AccessTokenMinutes { get; set; } = 15;

    public static bool IsValidKey(string? key) => key is not null && Encoding.UTF8.GetByteCount(key) >= 32;
}

public sealed class RefreshTokenOptions
{
    /// <summary>Sliding lifetime: each rotation issues a token valid for this many days.</summary>
    public int SlidingDays { get; set; } = 30;

    /// <summary>Absolute lifetime of one sign-in; after this the user signs in again.</summary>
    public int AbsoluteDays { get; set; } = 90;
}

public sealed class GoogleAuthOptions
{
    /// <summary>OAuth client IDs (web, Android, iOS) whose ID tokens are accepted as the audience.</summary>
    public string[] ClientIds { get; set; } = [];

    public bool Enabled => ClientIds.Any(id => !string.IsNullOrWhiteSpace(id));
}

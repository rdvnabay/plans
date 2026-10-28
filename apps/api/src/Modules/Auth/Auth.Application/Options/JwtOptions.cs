using System.Text;

namespace PersonalHub.Modules.Auth.Application.Options;

public sealed class JwtOptions
{
    public string Issuer { get; set; } = "personalhub-api";
    public string Audience { get; set; } = "personalhub-clients";

    /// <summary>HMAC-SHA256 key, at least 32 bytes. Supply via user-secrets / environment (Auth__Jwt__SigningKey).</summary>
    public string? SigningKey { get; set; }

    public int AccessTokenMinutes { get; set; } = 15;

    public static bool IsValidKey(string? key) => key is not null && Encoding.UTF8.GetByteCount(key) >= 32;
}

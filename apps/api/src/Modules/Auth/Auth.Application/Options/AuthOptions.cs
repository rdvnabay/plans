namespace PersonalHub.Modules.Auth.Application.Options;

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

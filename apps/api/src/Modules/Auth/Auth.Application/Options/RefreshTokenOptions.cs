namespace PersonalHub.Modules.Auth.Application.Options;

public sealed class RefreshTokenOptions
{
    /// <summary>Sliding lifetime: each rotation issues a token valid for this many days.</summary>
    public int SlidingDays { get; set; } = 30;

    /// <summary>Absolute lifetime of one sign-in; after this the user signs in again.</summary>
    public int AbsoluteDays { get; set; } = 90;
}

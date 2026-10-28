namespace PersonalHub.Modules.Auth.Infrastructure;

public enum RefreshRotationStatus
{
    Rotated,
    Invalid,
    /// <summary>An already-used token was presented: likely theft. The whole family has been revoked.</summary>
    ReuseDetected,
}

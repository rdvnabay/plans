namespace PersonalHub.Modules.Auth.Application.Contracts;

/// <summary>How a refresh token rotation ended.</summary>
public enum RefreshRotationStatus
{
    Rotated,
    Invalid,
    /// <summary>An already-used token was presented: likely theft. The whole family has been revoked.</summary>
    ReuseDetected,
}

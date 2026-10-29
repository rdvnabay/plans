namespace PersonalHub.Modules.Auth.Application.Contracts;

/// <summary>Outcome of verifying a short-lived e-mailed code.</summary>
public enum CodeCheck
{
    Valid,
    Invalid,

    /// <summary>The account is locked out; no comparison is attempted and no attempt is counted.</summary>
    LockedOut,
}

namespace PersonalHub.Modules.Auth.Application.Contracts;

/// <summary>Outcome of a password check: success, wrong password, or lockout after repeated failures.</summary>
public enum PasswordCheck
{
    Success,
    Invalid,
    LockedOut,
}

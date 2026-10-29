namespace PersonalHub.Modules.Auth.Application.Contracts;

/// <summary>Why an auth use case failed; the HTTP layer decides the status code, title and message for each value.</summary>
public enum AuthFailure
{
    None,
    Validation,
    InvalidCredentials,
    LockedOut,
    SessionExpired,
    GoogleNotConfigured,
    GoogleIdentityRejected,
    GoogleLinkFailed,
    GoogleAccountCreationFailed,
    InvalidCode,
    Unauthenticated,
}

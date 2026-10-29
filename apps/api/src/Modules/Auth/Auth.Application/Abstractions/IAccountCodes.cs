using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Abstractions;

/// <summary>
/// Short-lived numeric codes bound to the account's security stamp: e-mail confirmation and password reset.
/// </summary>
/// <remarks>
/// A code cannot be created for an account that no longer exists, so creation returns null. Verification also
/// enforces the lockout budget, because a wrong code is a failed access attempt: a locked account returns
/// <see cref="CodeCheck.LockedOut"/> and a wrong code is counted before <see cref="CodeCheck.Invalid"/> is
/// returned. <c>UserManager</c> accepts no cancellation token, so implementations cannot forward it.
/// </remarks>
public interface IAccountCodes
{
    Task<string?> CreateEmailConfirmationCodeAsync(Guid userId, CancellationToken cancellationToken);

    Task<string?> CreatePasswordResetCodeAsync(Guid userId, CancellationToken cancellationToken);

    Task<CodeCheck> VerifyEmailConfirmationCodeAsync(Guid userId, string code, CancellationToken cancellationToken);

    Task<CodeCheck> VerifyPasswordResetCodeAsync(Guid userId, string code, CancellationToken cancellationToken);
}

using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Abstractions;

/// <summary>Security-state changes: proving an address, dropping a password and invalidating old sessions.</summary>
/// <remarks><c>UserManager</c> accepts no cancellation token, so implementations cannot forward it.</remarks>
public interface IAccountSecurity
{
    /// <summary>Marks the address confirmed after a mailed code proved ownership.</summary>
    Task<AccountWriteResult> MarkEmailConfirmedAsync(Guid userId, CancellationToken cancellationToken);

    Task<AccountWriteResult> RemovePasswordAsync(Guid userId, CancellationToken cancellationToken);

    Task<AccountWriteResult> ResetPasswordAsync(Guid userId, string code, string newPassword, CancellationToken cancellationToken);

    /// <summary>Invalidates access tokens issued for the previous stamp.</summary>
    Task<AccountWriteResult> RotateSecurityStampAsync(Guid userId, CancellationToken cancellationToken);

    /// <summary>Clears the failure counter after a code or password proved ownership.</summary>
    Task ResetFailedAttemptsAsync(Guid userId, CancellationToken cancellationToken);
}

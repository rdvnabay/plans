using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Abstractions;

/// <summary>Password verification and the lockout budget shared by login and the code-based flows.</summary>
/// <remarks><c>UserManager</c> and <c>SignInManager</c> accept no cancellation token, so implementations cannot forward it.</remarks>
public interface IAccountSignIn
{
    Task<bool> IsLockedOutAsync(Guid userId, CancellationToken cancellationToken);

    /// <summary>
    /// Checks the password and counts a failure against the lockout budget. A missing user still spends the
    /// same time on a dummy hash so response timing does not reveal whether the account exists.
    /// </summary>
    Task<PasswordCheck> CheckPasswordAsync(Guid? userId, string password, CancellationToken cancellationToken);
}

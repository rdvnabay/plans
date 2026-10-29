using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Abstractions;

/// <summary>
/// Account rows and how they are found, created and linked. Implemented over ASP.NET Core Identity so the
/// application layer never sees <c>UserManager</c>, <c>IdentityResult</c> or the persistence entity.
/// </summary>
/// <remarks>
/// <c>UserManager</c> methods do not accept a cancellation token; implementations forward it wherever the
/// underlying query allows it.
/// </remarks>
public interface IAccountStore
{
    Task<AccountContact?> FindByEmailAsync(string email, CancellationToken cancellationToken);

    Task<AccountContact?> FindByIdAsync(Guid userId, CancellationToken cancellationToken);

    Task<Guid?> FindIdByLoginAsync(string provider, string subject, CancellationToken cancellationToken);

    Task<AccountWriteResult> CreateWithPasswordAsync(string email, string password, CancellationToken cancellationToken);

    /// <summary>Creates an e-mail-confirmed account without a password, as used by Google sign-in.</summary>
    Task<AccountWriteResult> CreateExternalAsync(string email, CancellationToken cancellationToken);

    Task<AccountWriteResult> AddLoginAsync(Guid userId, string provider, string subject, CancellationToken cancellationToken);

    /// <summary>Account details for <c>/me</c>; null when the account no longer exists.</summary>
    Task<CurrentUserDto?> GetProfileAsync(Guid userId, CancellationToken cancellationToken);
}

using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Queries.GetCurrentUser;

public sealed class GetCurrentUserQueryHandler
{
    private readonly IAccountStore _accounts;

    internal GetCurrentUserQueryHandler(IAccountStore accounts) => _accounts = accounts;

    /// <summary>Null when the caller has no usable identity or the account no longer exists.</summary>
    public Task<CurrentUserDto?> HandleAsync(GetCurrentUserQuery query, CancellationToken cancellationToken = default) =>
        query.UserId is { } userId
            ? _accounts.GetProfileAsync(userId, cancellationToken)
            : Task.FromResult<CurrentUserDto?>(null);
}

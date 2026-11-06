using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Auth.Application.Abstractions;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Queries.GetCurrentUser;

internal sealed class GetCurrentUserQueryHandler(IAccountStore accounts)
    : IQueryHandler<GetCurrentUserQuery, CurrentUserDto?>
{
    /// <summary>Null when the account no longer exists.</summary>
    public Task<CurrentUserDto?> HandleAsync(GetCurrentUserQuery query, CancellationToken cancellationToken = default) =>
        accounts.GetProfileAsync(query.UserId, cancellationToken);
}

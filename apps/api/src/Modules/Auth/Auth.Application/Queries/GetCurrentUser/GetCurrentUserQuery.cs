using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Queries.GetCurrentUser;

/// <summary>Account, role and sign-in provider details of the signed-in user.</summary>
public sealed record GetCurrentUserQuery(Guid UserId) : IQuery<CurrentUserDto?>;

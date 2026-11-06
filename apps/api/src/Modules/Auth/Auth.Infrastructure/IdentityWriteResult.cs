using Microsoft.AspNetCore.Identity;
using PersonalHub.Modules.Auth.Application.Contracts;
using PersonalHub.Modules.Auth.Infrastructure.Persistence;

namespace PersonalHub.Modules.Auth.Infrastructure;

/// <summary>
/// Shared translation between Identity results and the module's write contract, so the three adapters that
/// touch <see cref="UserManager{TUser}"/> report the same field-keyed messages.
/// </summary>
internal static class IdentityWriteResult
{
    internal static Task<PersonalHubUser?> FindUserAsync(UserManager<PersonalHubUser> users, Guid userId) =>
        users.FindByIdAsync(userId.ToString());

    internal static AccountWriteResult From(IdentityResult result, Guid userId) =>
        result.Succeeded ? AccountWriteResult.Success(userId) : AccountWriteResult.Invalid(MapErrors(result));

    /// <summary>Password rules report against the <c>password</c> field; anything else belongs to the address.</summary>
    private static List<AuthFieldError> MapErrors(IdentityResult result) =>
        result.Errors
            .GroupBy(error => error.Code.StartsWith("Password", StringComparison.Ordinal) ? "password" : "email", StringComparer.Ordinal)
            .SelectMany(group => group.Select(error => error.Description).Distinct(StringComparer.Ordinal).Select(message => new AuthFieldError(group.Key, message)))
            .ToList();
}

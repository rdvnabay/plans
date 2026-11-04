namespace PersonalHub.BuildingBlocks.Web;

public static class CurrentUserExtensions
{
    /// <summary>Returns the authenticated user's identifier as a Guid.</summary>
    /// <exception cref="MissingUserIdentityException">The current user has no valid Guid identifier.</exception>
    public static Guid RequireUserId(this ICurrentUser currentUser)
    {
        ArgumentNullException.ThrowIfNull(currentUser);

        if (!Guid.TryParse(currentUser.Id, out var userId))
        {
            throw new MissingUserIdentityException();
        }

        return userId;
    }
}

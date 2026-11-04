using PersonalHub.BuildingBlocks.Web;

namespace PersonalHub.Modules.DailyTimeline.Api;

/// <summary>Converts the authenticated HTTP identity into the typed application user identifier.</summary>
internal static class DailyTimelineCurrentUserExtensions
{
    internal static Guid RequireUserId(this ICurrentUser currentUser)
    {
        if (Guid.TryParse(currentUser.Id, out var userId))
        {
            return userId;
        }

        throw new MissingUserIdentityException();
    }
}

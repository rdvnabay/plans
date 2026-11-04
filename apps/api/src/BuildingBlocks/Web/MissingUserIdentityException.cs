namespace PersonalHub.BuildingBlocks.Web;

/// <summary>Raised when an authenticated request has no valid GUID user identifier.</summary>
public class MissingUserIdentityException()
    : Exception("Authenticated user identifier is missing.");

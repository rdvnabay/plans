namespace PersonalHub.BuildingBlocks.Web;

/// <summary>Represents a request without a valid authenticated user identifier.</summary>
public sealed class MissingUserIdentityException() : Exception("Authenticated user identifier is missing.");

namespace PersonalHub.Api.Identity;

public sealed class MissingUserIdentityException() : Exception("Authenticated user identifier is missing.");

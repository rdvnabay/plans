namespace PersonalHub.Modules.Auth.Application.Contracts;

/// <summary>The identity fields a use case needs before asking the store to act on an account.</summary>
public sealed record AccountContact(Guid Id, string? Email, bool EmailConfirmed);

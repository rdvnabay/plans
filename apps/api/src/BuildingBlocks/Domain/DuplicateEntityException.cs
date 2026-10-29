namespace PersonalHub.BuildingBlocks.Domain;

/// <summary>An entity with the same identity already exists in the aggregate (HTTP 409).</summary>
public sealed class DuplicateEntityException(string message) : DomainRuleViolationException(message);

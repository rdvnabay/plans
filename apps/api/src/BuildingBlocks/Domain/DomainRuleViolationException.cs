namespace PersonalHub.BuildingBlocks.Domain;

/// <summary>Represents a rejected domain operation that must not be persisted.</summary>
public class DomainRuleViolationException(string message) : Exception(message);

namespace PersonalHub.Domain.Health;

/// <summary>Invalid health aggregate state; maps to HTTP 400 through the shared domain rule violation handler.</summary>
public sealed class HealthDomainRuleViolationException(string message)
    : PersonalHub.BuildingBlocks.Domain.DomainRuleViolationException(message);

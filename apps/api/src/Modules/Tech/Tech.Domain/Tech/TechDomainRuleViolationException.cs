namespace PersonalHub.Domain.Tech;

/// <summary>Invalid Tech catalog state; maps to HTTP 400 through the shared domain rule violation handler.</summary>
public sealed class TechDomainRuleViolationException(string message)
    : PersonalHub.BuildingBlocks.Domain.DomainRuleViolationException(message);

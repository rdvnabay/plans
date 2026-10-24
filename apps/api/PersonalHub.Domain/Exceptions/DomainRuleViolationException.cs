namespace PersonalHub.Domain.Exceptions;

public class DomainRuleViolationException(string message)
    : PersonalHub.BuildingBlocks.Domain.DomainRuleViolationException(message);

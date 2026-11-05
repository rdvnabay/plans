namespace PersonalHub.Domain.Language;

public sealed class LanguageDomainRuleViolationException(string message)
    : PersonalHub.BuildingBlocks.Domain.DomainRuleViolationException(message);

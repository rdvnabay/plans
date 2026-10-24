namespace PersonalHub.Domain.Books;

public sealed class BookDomainRuleViolationException(string message)
    : PersonalHub.BuildingBlocks.Domain.DomainRuleViolationException(message);

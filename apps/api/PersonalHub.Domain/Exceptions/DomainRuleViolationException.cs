namespace PersonalHub.Domain.Exceptions;

/// <summary>
/// A business rule rejected the operation in the current state (HTTP 400).
/// Broken internal invariants (programming errors) stay <see cref="InvalidOperationException"/>.
/// </summary>
public class DomainRuleViolationException(string message) : Exception(message);

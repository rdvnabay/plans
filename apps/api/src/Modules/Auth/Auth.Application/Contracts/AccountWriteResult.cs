namespace PersonalHub.Modules.Auth.Application.Contracts;

/// <summary>Result of a write that creates or updates an account row.</summary>
public sealed record AccountWriteResult(bool Succeeded, Guid UserId, IReadOnlyList<AuthFieldError>? Errors)
{
    public static AccountWriteResult Success(Guid userId) => new(true, userId, null);

    /// <summary>The account disappeared between two calls in the same use case.</summary>
    public static AccountWriteResult Missing() => new(false, Guid.Empty, null);

    public static AccountWriteResult Invalid(IReadOnlyList<AuthFieldError> errors) => new(false, Guid.Empty, errors);
}

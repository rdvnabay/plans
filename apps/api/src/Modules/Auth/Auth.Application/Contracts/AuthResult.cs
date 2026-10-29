namespace PersonalHub.Modules.Auth.Application.Contracts;

/// <summary>Outcome of an auth command: a token pair on success, otherwise the failure the HTTP layer renders.</summary>
public sealed record AuthResult(AuthFailure Failure, TokenResponse? Tokens = null, IReadOnlyList<AuthFieldError>? Errors = null)
{
    public bool IsSuccess => Failure == AuthFailure.None;

    public static AuthResult Ok(TokenResponse? tokens = null) => new(AuthFailure.None, tokens);

    public static AuthResult Fail(AuthFailure failure) => new(failure);

    public static AuthResult Validation(IReadOnlyList<AuthFieldError> errors) => new(AuthFailure.Validation, Errors: errors);
}

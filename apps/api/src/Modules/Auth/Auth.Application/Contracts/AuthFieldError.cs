namespace PersonalHub.Modules.Auth.Application.Contracts;

/// <summary>One validation message tied to the request field it belongs to (<c>email</c>, <c>password</c> or <c>code</c>).</summary>
public sealed record AuthFieldError(string Field, string Message);

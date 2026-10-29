namespace PersonalHub.Modules.Auth.Application.Commands.Login;

/// <summary>Signs in with e-mail and password.</summary>
public sealed record LoginCommand(string? Email, string? Password);

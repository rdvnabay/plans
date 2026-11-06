using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.Login;

/// <summary>Signs in with e-mail and password.</summary>
public sealed record LoginCommand(string? Email, string? Password) : ICommand<TokenResponse>;

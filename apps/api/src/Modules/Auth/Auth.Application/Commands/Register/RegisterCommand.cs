using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.Register;

/// <summary>Creates an e-mail/password account and signs it in.</summary>
public sealed record RegisterCommand(string? Email, string? Password) : ICommand<TokenResponse>;

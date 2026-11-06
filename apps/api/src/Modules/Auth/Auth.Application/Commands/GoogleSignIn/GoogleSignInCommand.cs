using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Auth.Application.Contracts;

namespace PersonalHub.Modules.Auth.Application.Commands.GoogleSignIn;

/// <summary>Signs in (or registers) with a Google ID token. <paramref name="GoogleEnabled"/> comes from configuration.</summary>
public sealed record GoogleSignInCommand(string? IdToken, bool GoogleEnabled) : ICommand<TokenResponse>;

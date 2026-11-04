using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.GoogleSignIn;
using PersonalHub.Modules.Auth.Application.Commands.Login;
using PersonalHub.Modules.Auth.Application.Commands.Logout;
using PersonalHub.Modules.Auth.Application.Commands.LogoutAll;
using PersonalHub.Modules.Auth.Application.Commands.RefreshSession;
using PersonalHub.Modules.Auth.Application.Commands.Register;
using PersonalHub.Modules.Auth.Application.Options;
using PersonalHub.Modules.Auth.Application.Queries.GetCurrentUser;

namespace PersonalHub.Modules.Auth.Api;

/// <summary>
/// Authentication endpoints: e-mail/password and Google sign-in issue a short-lived JWT access token plus a
/// rotating refresh token. The use cases live in <c>Auth.Application</c>; this file only binds HTTP, and failures
/// reach the client through <c>GlobalExceptionHandler</c> as Problem Details.
/// </summary>
internal static class AuthEndpoints
{
    public const string CredentialsRateLimit = "auth";
    public const string TokenRateLimit = "auth-token";

    internal static void Map(RouteGroupBuilder group)
    {
        group.MapGet("/options", (IHostEnvironment environment, IOptions<AuthOptions> options) => Results.Ok(new
        {
            guestEnabled = environment.IsDevelopment(),
            googleEnabled = options.Value.Google.Enabled,
            passwordEnabled = true,
        })).AllowAnonymous();

        group.MapPost("/register", RegisterAsync).AllowAnonymous().RequireRateLimiting(CredentialsRateLimit);
        group.MapPost("/login", LoginAsync).AllowAnonymous().RequireRateLimiting(CredentialsRateLimit);
        group.MapPost("/google", GoogleAsync).AllowAnonymous().RequireRateLimiting(CredentialsRateLimit);
        group.MapPost("/refresh", RefreshAsync).AllowAnonymous().RequireRateLimiting(TokenRateLimit);
        group.MapPost("/logout", LogoutAsync).AllowAnonymous().RequireRateLimiting(TokenRateLimit);
        group.MapPost("/logout-all", LogoutAllAsync).RequireRateLimiting(TokenRateLimit);
        group.MapGet("/me", MeAsync);
    }

    private static async Task<IResult> RegisterAsync(
        CredentialsRequest request,
        RegisterCommandHandler handler,
        CancellationToken cancellationToken) =>
        Results.Ok(await handler.HandleAsync(new RegisterCommand(request.Email, request.Password), cancellationToken));

    private static async Task<IResult> LoginAsync(
        CredentialsRequest request,
        LoginCommandHandler handler,
        CancellationToken cancellationToken) =>
        Results.Ok(await handler.HandleAsync(new LoginCommand(request.Email, request.Password), cancellationToken));

    private static async Task<IResult> GoogleAsync(
        GoogleSignInRequest request,
        GoogleSignInCommandHandler handler,
        IOptions<AuthOptions> options,
        CancellationToken cancellationToken) =>
        Results.Ok(await handler.HandleAsync(
            new GoogleSignInCommand(request.IdToken, options.Value.Google.Enabled),
            cancellationToken));

    private static async Task<IResult> RefreshAsync(
        RefreshRequest request,
        RefreshSessionCommandHandler handler,
        CancellationToken cancellationToken) =>
        Results.Ok(await handler.HandleAsync(new RefreshSessionCommand(request.RefreshToken), cancellationToken));

    private static async Task<IResult> LogoutAsync(
        RefreshRequest request,
        LogoutCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new LogoutCommand(request.RefreshToken), cancellationToken);
        return Results.NoContent();
    }

    private static async Task<IResult> LogoutAllAsync(
        ICurrentUser currentUser,
        LogoutAllCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new LogoutAllCommand(CurrentUserId(currentUser)), cancellationToken);
        return Results.NoContent();
    }

    private static async Task<IResult> MeAsync(
        ICurrentUser currentUser,
        GetCurrentUserQueryHandler handler,
        CancellationToken cancellationToken)
    {
        var user = await handler.HandleAsync(new GetCurrentUserQuery(CurrentUserId(currentUser)), cancellationToken);
        return user is null ? Results.Unauthorized() : Results.Ok(new { data = CurrentUserResponse.From(user) });
    }

    /// <summary>The access token carries the account id in <c>sub</c>; anything else is treated as no identity.</summary>
    internal static Guid? CurrentUserId(ICurrentUser currentUser) =>
        Guid.TryParse(currentUser.Id, out var userId) ? userId : null;
}

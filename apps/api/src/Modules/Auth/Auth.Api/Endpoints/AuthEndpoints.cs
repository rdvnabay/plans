using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.ConfirmEmail;
using PersonalHub.Modules.Auth.Application.Commands.ForgotPassword;
using PersonalHub.Modules.Auth.Application.Commands.GoogleSignIn;
using PersonalHub.Modules.Auth.Application.Commands.Login;
using PersonalHub.Modules.Auth.Application.Commands.Logout;
using PersonalHub.Modules.Auth.Application.Commands.LogoutAll;
using PersonalHub.Modules.Auth.Application.Commands.RefreshSession;
using PersonalHub.Modules.Auth.Application.Commands.Register;
using PersonalHub.Modules.Auth.Application.Commands.ResendConfirmation;
using PersonalHub.Modules.Auth.Application.Commands.ResetPassword;
using PersonalHub.Modules.Auth.Application.Options;
using PersonalHub.Modules.Auth.Application.Queries.GetCurrentUser;

namespace PersonalHub.Modules.Auth.Api.Endpoints;

/// <summary>
/// Maps the Auth HTTP surface. Use cases own authentication rules; this class only binds HTTP and maps results.
/// </summary>
internal static class AuthEndpoints
{
    internal const string CredentialsRateLimit = "auth";
    internal const string TokenRateLimit = "auth-token";

    internal static void Map(RouteGroupBuilder group)
    {
        group.MapGet("/options", GetOptions)
            .AllowAnonymous()
            .WithName("Auth_GetOptions");

        group.MapPost("/register", RegisterAsync)
            .AllowAnonymous()
            .RequireRateLimiting(CredentialsRateLimit)
            .WithName("Auth_Register");

        group.MapPost("/login", LoginAsync)
            .AllowAnonymous()
            .RequireRateLimiting(CredentialsRateLimit)
            .WithName("Auth_Login");

        group.MapPost("/google", GoogleAsync)
            .AllowAnonymous()
            .RequireRateLimiting(CredentialsRateLimit)
            .WithName("Auth_Google");

        group.MapPost("/refresh", RefreshAsync)
            .AllowAnonymous()
            .RequireRateLimiting(TokenRateLimit)
            .WithName("Auth_Refresh");

        group.MapPost("/logout", LogoutAsync)
            .AllowAnonymous()
            .RequireRateLimiting(TokenRateLimit)
            .WithName("Auth_Logout");

        group.MapPost("/logout-all", LogoutAllAsync)
            .RequireRateLimiting(TokenRateLimit)
            .WithName("Auth_LogoutAll");

        group.MapGet("/me", MeAsync)
            .WithName("Auth_Me");

        group.MapPost("/forgot-password", ForgotPasswordAsync)
            .AllowAnonymous()
            .RequireRateLimiting(CredentialsRateLimit)
            .WithName("Auth_ForgotPassword");

        group.MapPost("/reset-password", ResetPasswordAsync)
            .AllowAnonymous()
            .RequireRateLimiting(CredentialsRateLimit)
            .WithName("Auth_ResetPassword");

        group.MapPost("/confirm-email", ConfirmEmailAsync)
            .RequireRateLimiting(CredentialsRateLimit)
            .WithName("Auth_ConfirmEmail");

        group.MapPost("/resend-confirmation", ResendConfirmationAsync)
            .RequireRateLimiting(CredentialsRateLimit)
            .WithName("Auth_ResendConfirmation");
    }

    private static IResult GetOptions(IHostEnvironment environment, IOptions<AuthOptions> options) =>
        Results.Ok(new
        {
            guestEnabled = environment.IsDevelopment(),
            googleEnabled = options.Value.Google.Enabled,
            passwordEnabled = true,
        });

    private static async Task<IResult> RegisterAsync(
        CredentialsRequest request,
        RegisterCommandHandler handler,
        CancellationToken cancellationToken) =>
        Results.Ok(await handler.HandleAsync(
            new RegisterCommand(request.Email, request.Password),
            cancellationToken));

    private static async Task<IResult> LoginAsync(
        CredentialsRequest request,
        LoginCommandHandler handler,
        CancellationToken cancellationToken) =>
        Results.Ok(await handler.HandleAsync(
            new LoginCommand(request.Email, request.Password),
            cancellationToken));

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
        Results.Ok(await handler.HandleAsync(
            new RefreshSessionCommand(request.RefreshToken),
            cancellationToken));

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
        return user is null
            ? Results.Unauthorized()
            : Results.Ok(new { data = CurrentUserResponse.From(user) });
    }

    private static async Task<IResult> ForgotPasswordAsync(
        EmailRequest request,
        ForgotPasswordCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new ForgotPasswordCommand(request.Email), cancellationToken);
        return Results.NoContent();
    }

    private static async Task<IResult> ResetPasswordAsync(
        ResetPasswordRequest request,
        ResetPasswordCommandHandler handler,
        CancellationToken cancellationToken) =>
        Results.Ok(await handler.HandleAsync(
            new ResetPasswordCommand(request.Email, request.Code, request.NewPassword),
            cancellationToken));

    private static async Task<IResult> ConfirmEmailAsync(
        ConfirmEmailRequest request,
        ICurrentUser currentUser,
        ConfirmEmailCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new ConfirmEmailCommand(CurrentUserId(currentUser), request.Code),
            cancellationToken);
        return Results.NoContent();
    }

    private static async Task<IResult> ResendConfirmationAsync(
        ICurrentUser currentUser,
        ResendConfirmationCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(
            new ResendConfirmationCommand(CurrentUserId(currentUser)),
            cancellationToken);
        return Results.NoContent();
    }

    /// <summary>The access token carries the account id in <c>sub</c>; anything else is treated as no identity.</summary>
    private static Guid? CurrentUserId(ICurrentUser currentUser) =>
        Guid.TryParse(currentUser.Id, out var userId) ? userId : null;
}

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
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

namespace PersonalHub.Modules.Auth.Api;

/// <summary>
/// Binds <c>/api/v1/auth</c>: e-mail/password and Google sign-in issue a short-lived JWT access token plus a rotating
/// refresh token, and password reset and e-mail confirmation with short e-mailed codes live here as well.
/// The use cases live in <c>Auth.Application</c>; this class only binds HTTP, and failures reach the client through
/// <c>GlobalExceptionHandler</c> as Problem Details.
/// <list type="bullet">
/// <item>Codes are TOTP values bound to the account's security stamp: they expire within minutes and die as soon as
/// the password changes.</item>
/// <item>Every wrong code counts as a failed access attempt, so the account lockout (5 attempts / 15 min) caps code
/// guessing at a handful of tries per code lifetime.</item>
/// <item>"Forgot password" always answers 204 and sends from a background queue: neither the response nor its
/// timing reveals whether the address has an account.</item>
/// </list>
/// </summary>
[ApiController]
[Route("api/v1/auth")]
public sealed class AuthController(ICurrentUser currentUser) : ControllerBase
{
    internal const string CredentialsRateLimit = "auth";
    internal const string TokenRateLimit = "auth-token";

    [HttpGet("options")]
    [AllowAnonymous]
    public IActionResult GetOptions(
        [FromServices] IHostEnvironment environment,
        [FromServices] IOptions<AuthOptions> options)
    {
        return Ok(new
        {
            guestEnabled = environment.IsDevelopment(),
            googleEnabled = options.Value.Google.Enabled,
            passwordEnabled = true,
        });
    }

    [HttpPost("register")]
    [AllowAnonymous]
    [EnableRateLimiting(CredentialsRateLimit)]
    public async Task<IActionResult> Register(
        [FromBody] CredentialsRequest request,
        [FromServices] RegisterCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var tokens = await handler.HandleAsync(new RegisterCommand(request.Email, request.Password), cancellationToken);
        return Ok(tokens);
    }

    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting(CredentialsRateLimit)]
    public async Task<IActionResult> Login(
        [FromBody] CredentialsRequest request,
        [FromServices] LoginCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var tokens = await handler.HandleAsync(new LoginCommand(request.Email, request.Password), cancellationToken);
        return Ok(tokens);
    }

    [HttpPost("google")]
    [AllowAnonymous]
    [EnableRateLimiting(CredentialsRateLimit)]
    public async Task<IActionResult> Google(
        [FromBody] GoogleSignInRequest request,
        [FromServices] GoogleSignInCommandHandler handler,
        [FromServices] IOptions<AuthOptions> options,
        CancellationToken cancellationToken)
    {
        var tokens = await handler.HandleAsync(new GoogleSignInCommand(request.IdToken, options.Value.Google.Enabled), cancellationToken);
        return Ok(tokens);
    }

    [HttpPost("refresh")]
    [AllowAnonymous]
    [EnableRateLimiting(TokenRateLimit)]
    public async Task<IActionResult> Refresh(
        [FromBody] RefreshRequest request,
        [FromServices] RefreshSessionCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var tokens = await handler.HandleAsync(new RefreshSessionCommand(request.RefreshToken), cancellationToken);
        return Ok(tokens);
    }

    [HttpPost("logout")]
    [AllowAnonymous]
    [EnableRateLimiting(TokenRateLimit)]
    public async Task<IActionResult> Logout(
        [FromBody] RefreshRequest request,
        [FromServices] LogoutCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new LogoutCommand(request.RefreshToken), cancellationToken);
        return NoContent();
    }

    [HttpPost("logout-all")]
    [EnableRateLimiting(TokenRateLimit)]
    public async Task<IActionResult> LogoutAll(
        [FromServices] LogoutAllCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new LogoutAllCommand(CurrentUserId()), cancellationToken);
        return NoContent();
    }

    [HttpGet("me")]
    public async Task<IActionResult> Me(
        [FromServices] GetCurrentUserQueryHandler handler,
        CancellationToken cancellationToken)
    {
        var user = await handler.HandleAsync(new GetCurrentUserQuery(CurrentUserId()), cancellationToken);
        return user is null ? Unauthorized() : Ok(new { data = CurrentUserResponse.From(user) });
    }

    [HttpPost("forgot-password")]
    [AllowAnonymous]
    [EnableRateLimiting(CredentialsRateLimit)]
    public async Task<IActionResult> ForgotPassword(
        [FromBody] EmailRequest request,
        [FromServices] ForgotPasswordCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new ForgotPasswordCommand(request.Email), cancellationToken);
        return NoContent();
    }

    [HttpPost("reset-password")]
    [AllowAnonymous]
    [EnableRateLimiting(CredentialsRateLimit)]
    public async Task<IActionResult> ResetPassword(
        [FromBody] ResetPasswordRequest request,
        [FromServices] ResetPasswordCommandHandler handler,
        CancellationToken cancellationToken)
    {
        var tokens = await handler.HandleAsync(
            new ResetPasswordCommand(request.Email, request.Code, request.NewPassword),
            cancellationToken);
        return Ok(tokens);
    }

    [HttpPost("confirm-email")]
    [EnableRateLimiting(CredentialsRateLimit)]
    public async Task<IActionResult> ConfirmEmail(
        [FromBody] ConfirmEmailRequest request,
        [FromServices] ConfirmEmailCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new ConfirmEmailCommand(CurrentUserId(), request.Code), cancellationToken);
        return NoContent();
    }

    [HttpPost("resend-confirmation")]
    [EnableRateLimiting(CredentialsRateLimit)]
    public async Task<IActionResult> ResendConfirmation(
        [FromServices] ResendConfirmationCommandHandler handler,
        CancellationToken cancellationToken)
    {
        await handler.HandleAsync(new ResendConfirmationCommand(CurrentUserId()), cancellationToken);
        return NoContent();
    }

    /// <summary>The access token carries the account id in <c>sub</c>; anything else is treated as no identity.</summary>
    private Guid? CurrentUserId() => Guid.TryParse(currentUser.Id, out var userId) ? userId : null;
}

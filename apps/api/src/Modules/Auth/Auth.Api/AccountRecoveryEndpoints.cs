using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Auth.Api.Contracts;
using PersonalHub.Modules.Auth.Application.Commands.ConfirmEmail;
using PersonalHub.Modules.Auth.Application.Commands.ForgotPassword;
using PersonalHub.Modules.Auth.Application.Commands.ResendConfirmation;
using PersonalHub.Modules.Auth.Application.Commands.ResetPassword;

namespace PersonalHub.Modules.Auth.Api;

/// <summary>
/// Password reset and e-mail confirmation with short e-mailed codes.
/// <list type="bullet">
/// <item>Codes are TOTP values bound to the account's security stamp: they expire within minutes and die as soon as
/// the password changes.</item>
/// <item>Every wrong code counts as a failed access attempt, so the account lockout (5 attempts / 15 min) caps code
/// guessing at a handful of tries per code lifetime.</item>
/// <item>"Forgot password" always answers 204 and sends from a background queue: neither the response nor its
/// timing reveals whether the address has an account.</item>
/// </list>
/// </summary>
internal static class AccountRecoveryEndpoints
{
    internal static void Map(RouteGroupBuilder group)
    {
        group.MapPost("/forgot-password", ForgotPasswordAsync).AllowAnonymous().RequireRateLimiting(AuthEndpoints.CredentialsRateLimit);
        group.MapPost("/reset-password", ResetPasswordAsync).AllowAnonymous().RequireRateLimiting(AuthEndpoints.CredentialsRateLimit);
        group.MapPost("/confirm-email", ConfirmEmailAsync).RequireRateLimiting(AuthEndpoints.CredentialsRateLimit);
        group.MapPost("/resend-confirmation", ResendConfirmationAsync).RequireRateLimiting(AuthEndpoints.CredentialsRateLimit);
    }

    private static async Task<IResult> ForgotPasswordAsync(
        EmailRequest request,
        ForgotPasswordCommandHandler handler,
        CancellationToken cancellationToken) =>
        AuthHttpResult.ToCompletedResult(await handler.HandleAsync(new ForgotPasswordCommand(request.Email), cancellationToken));

    private static async Task<IResult> ResetPasswordAsync(
        ResetPasswordRequest request,
        ResetPasswordCommandHandler handler,
        CancellationToken cancellationToken) =>
        AuthHttpResult.ToTokensResult(await handler.HandleAsync(
            new ResetPasswordCommand(request.Email, request.Code, request.NewPassword),
            cancellationToken));

    private static async Task<IResult> ConfirmEmailAsync(
        ConfirmEmailRequest request,
        ICurrentUser currentUser,
        ConfirmEmailCommandHandler handler,
        CancellationToken cancellationToken) =>
        AuthHttpResult.ToCompletedResult(await handler.HandleAsync(
            new ConfirmEmailCommand(AuthEndpoints.CurrentUserId(currentUser), request.Code),
            cancellationToken));

    private static async Task<IResult> ResendConfirmationAsync(
        ICurrentUser currentUser,
        ResendConfirmationCommandHandler handler,
        CancellationToken cancellationToken) =>
        AuthHttpResult.ToCompletedResult(await handler.HandleAsync(
            new ResendConfirmationCommand(AuthEndpoints.CurrentUserId(currentUser)),
            cancellationToken));
}

using System.Security.Claims;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Routing;
using PersonalHub.Infrastructure.Data.Identity;
using PersonalHub.Modules.Auth.Infrastructure;

namespace PersonalHub.Modules.Auth.Api;

internal sealed record EmailRequest(string? Email);
internal sealed record ResetPasswordRequest(string? Email, string? Code, string? NewPassword);
internal sealed record ConfirmEmailRequest(string? Code);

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
    private const string InvalidCode = "Kod geçersiz ya da süresi dolmuş. Yeni kod isteyebilirsin.";

    internal static void Map(RouteGroupBuilder group)
    {
        group.MapPost("/forgot-password", ForgotPasswordAsync).AllowAnonymous().RequireRateLimiting(AuthEndpoints.CredentialsRateLimit);
        group.MapPost("/reset-password", ResetPasswordAsync).AllowAnonymous().RequireRateLimiting(AuthEndpoints.CredentialsRateLimit);
        group.MapPost("/confirm-email", ConfirmEmailAsync).RequireRateLimiting(AuthEndpoints.CredentialsRateLimit);
        group.MapPost("/resend-confirmation", ResendConfirmationAsync).RequireRateLimiting(AuthEndpoints.CredentialsRateLimit);
    }

    private static async Task<IResult> ForgotPasswordAsync(EmailRequest request, UserManager<PersonalHubUser> users, AccountEmailQueue emails)
    {
        var email = request.Email?.Trim();
        if (string.IsNullOrEmpty(email)) return Results.NoContent();

        var user = await users.FindByEmailAsync(email);
        if (user?.Email is not null && !await users.IsLockedOutAsync(user))
            emails.Enqueue(AccountEmailQueue.PasswordReset(user.Email, await users.GeneratePasswordResetTokenAsync(user)));

        return Results.NoContent();
    }

    private static async Task<IResult> ResetPasswordAsync(
        ResetPasswordRequest request,
        UserManager<PersonalHubUser> users,
        RefreshTokenService refreshTokens,
        TokenFactory tokens,
        CancellationToken cancellationToken)
    {
        var email = request.Email?.Trim();
        var code = request.Code?.Trim();
        if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(code) || string.IsNullOrEmpty(request.NewPassword))
            return Results.ValidationProblem(new Dictionary<string, string[]> { ["code"] = ["E-posta, kod ve yeni şifre gerekli."] }, title: "İstek doğrulaması başarısız oldu.");

        var user = await users.FindByEmailAsync(email);
        if (user is null) return InvalidCodeProblem();
        if (await users.IsLockedOutAsync(user)) return LockedOut();

        var valid = await users.VerifyUserTokenAsync(user, users.Options.Tokens.PasswordResetTokenProvider, UserManager<PersonalHubUser>.ResetPasswordTokenPurpose, code);
        if (!valid)
        {
            await users.AccessFailedAsync(user);
            return InvalidCodeProblem();
        }

        // Rotates the security stamp, so this code and any other outstanding code stop working.
        var reset = await users.ResetPasswordAsync(user, code, request.NewPassword);
        if (!reset.Succeeded) return AuthEndpoints.IdentityProblem(reset);

        // The code arrived at this address, which proves ownership.
        if (!user.EmailConfirmed)
        {
            user.EmailConfirmed = true;
            await users.UpdateAsync(user);
        }
        await users.ResetAccessFailedCountAsync(user);
        await refreshTokens.RevokeAllAsync(user.Id, "password-reset", cancellationToken);

        return Results.Ok(await tokens.CreateAsync(user, cancellationToken));
    }

    private static async Task<IResult> ConfirmEmailAsync(ConfirmEmailRequest request, ClaimsPrincipal principal, UserManager<PersonalHubUser> users)
    {
        var user = await AuthEndpoints.FindCurrentAsync(principal, users);
        if (user is null) return Results.Unauthorized();
        if (user.EmailConfirmed) return Results.NoContent();
        if (await users.IsLockedOutAsync(user)) return LockedOut();

        var result = await users.ConfirmEmailAsync(user, request.Code?.Trim() ?? string.Empty);
        if (!result.Succeeded)
        {
            await users.AccessFailedAsync(user);
            return InvalidCodeProblem();
        }

        await users.ResetAccessFailedCountAsync(user);
        return Results.NoContent();
    }

    private static async Task<IResult> ResendConfirmationAsync(ClaimsPrincipal principal, UserManager<PersonalHubUser> users, AccountEmailQueue emails)
    {
        var user = await AuthEndpoints.FindCurrentAsync(principal, users);
        if (user is null) return Results.Unauthorized();
        if (!user.EmailConfirmed && user.Email is not null)
            emails.Enqueue(AccountEmailQueue.ConfirmEmail(user.Email, await users.GenerateEmailConfirmationTokenAsync(user)));
        return Results.NoContent();
    }

    private static IResult InvalidCodeProblem() =>
        Results.Problem(statusCode: StatusCodes.Status400BadRequest, title: "Kod doğrulanamadı", detail: InvalidCode);

    private static IResult LockedOut() =>
        Results.Problem(statusCode: StatusCodes.Status429TooManyRequests, title: "Çok fazla deneme", detail: "Çok fazla hatalı deneme yapıldı. Birkaç dakika sonra tekrar dene.");
}

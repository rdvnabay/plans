using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using PersonalHub.Api.Identity.Auth.Email;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Infrastructure.Data.Identity;

namespace PersonalHub.Api.Identity.Auth;

public sealed record CredentialsRequest(string? Email, string? Password);
public sealed record RefreshRequest(string? RefreshToken);
public sealed record GoogleSignInRequest(string? IdToken);
public sealed record TokenResponse(string TokenType, string AccessToken, int ExpiresIn, string RefreshToken, DateTimeOffset RefreshTokenExpiresAt);
public sealed record CurrentUserResponse(Guid Id, string? Email, bool EmailConfirmed, IReadOnlyList<string> Roles, bool HasPassword, IReadOnlyList<string> Providers);

/// <summary>
/// Authentication endpoints: e-mail/password and Google sign-in issue a short-lived JWT access token plus a
/// rotating refresh token. Error responses are deliberately generic so they do not reveal which accounts exist.
/// </summary>
public static class AuthEndpoints
{
    public const string GoogleProvider = "Google";
    public const string CredentialsRateLimit = "auth";
    public const string TokenRateLimit = "auth-token";
    public const string AdministratorRole = AuthorizationRoles.Administrator;

    private const string InvalidCredentials = "E-posta veya şifre hatalı.";
    private const string SessionExpired = "Oturumun süresi doldu. Lütfen yeniden giriş yap.";

    public static IEndpointRouteBuilder MapPersonalHubAuth(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/auth").WithTags("Auth");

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
        group.MapAccountRecovery();

        return app;
    }

    private static async Task<IResult> RegisterAsync(CredentialsRequest request, UserManager<PersonalHubUser> users, AccountEmailQueue emails, TokenFactory tokens, CancellationToken cancellationToken)
    {
        var email = request.Email?.Trim();
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrEmpty(request.Password))
            return Results.ValidationProblem(new Dictionary<string, string[]> { ["email"] = ["E-posta ve şifre gerekli."] }, title: "İstek doğrulaması başarısız oldu.");

        var user = new PersonalHubUser { Id = Guid.NewGuid(), UserName = email, Email = email };
        var result = await users.CreateAsync(user, request.Password);
        if (!result.Succeeded) return IdentityProblem(result);

        emails.Enqueue(AccountEmailQueue.ConfirmEmail(email, await users.GenerateEmailConfirmationTokenAsync(user)));
        return Results.Ok(await tokens.CreateAsync(user, cancellationToken));
    }

    private static async Task<IResult> LoginAsync(
        CredentialsRequest request,
        UserManager<PersonalHubUser> users,
        SignInManager<PersonalHubUser> signIn,
        IPasswordHasher<PersonalHubUser> hasher,
        TokenFactory tokens,
        CancellationToken cancellationToken)
    {
        var email = request.Email?.Trim();
        var password = request.Password ?? string.Empty;
        var user = string.IsNullOrEmpty(email) ? null : await users.FindByEmailAsync(email);
        if (user is null)
        {
            // Equalize timing with the real path so response time does not reveal whether the account exists.
            hasher.VerifyHashedPassword(DummyUser, DummyHash.Value, password);
            return Unauthorized(InvalidCredentials);
        }

        var result = await signIn.CheckPasswordSignInAsync(user, password, lockoutOnFailure: true);
        if (result.IsLockedOut)
            return Results.Problem(statusCode: StatusCodes.Status429TooManyRequests, title: "Çok fazla deneme", detail: "Çok fazla hatalı deneme yapıldı. Birkaç dakika sonra tekrar dene.");
        if (!result.Succeeded) return Unauthorized(InvalidCredentials);

        return Results.Ok(await tokens.CreateAsync(user, cancellationToken));
    }

    private static async Task<IResult> GoogleAsync(
        GoogleSignInRequest request,
        IGoogleIdTokenValidator validator,
        UserManager<PersonalHubUser> users,
        RefreshTokenService refreshTokens,
        IOptions<AuthOptions> options,
        TokenFactory tokens,
        CancellationToken cancellationToken)
    {
        if (!options.Value.Google.Enabled)
            return Results.Problem(statusCode: StatusCodes.Status404NotFound, title: "Google ile giriş kapalı.");

        var identity = await validator.ValidateAsync(request.IdToken, cancellationToken);
        if (identity is null || !identity.EmailVerified)
            return Unauthorized("Google hesabı doğrulanamadı. Tekrar dene.");

        var user = await users.FindByLoginAsync(GoogleProvider, identity.Subject);
        if (user is null)
        {
            user = await users.FindByEmailAsync(identity.Email);
            if (user is null)
            {
                user = new PersonalHubUser { Id = Guid.NewGuid(), UserName = identity.Email, Email = identity.Email, EmailConfirmed = true };
                var created = await users.CreateAsync(user);
                if (!created.Succeeded) return Unauthorized("Google hesabıyla hesap oluşturulamadı.");
            }
            else if (!user.EmailConfirmed)
            {
                // Pre-account-takeover defence: an unverified local account with this address may have been
                // created by someone else. Google has proven ownership, so drop the unverified password and
                // end every existing session before linking.
                if (await users.HasPasswordAsync(user)) await users.RemovePasswordAsync(user);
                user.EmailConfirmed = true;
                await users.UpdateAsync(user);
                await users.UpdateSecurityStampAsync(user);
                await refreshTokens.RevokeAllAsync(user.Id, "google-link", cancellationToken);
            }

            var linked = await users.AddLoginAsync(user, new UserLoginInfo(GoogleProvider, identity.Subject, GoogleProvider));
            if (!linked.Succeeded) return Unauthorized("Google hesabı bağlanamadı.");
        }

        return Results.Ok(await tokens.CreateAsync(user, cancellationToken));
    }

    private static async Task<IResult> RefreshAsync(RefreshRequest request, RefreshTokenService refreshTokens, UserManager<PersonalHubUser> users, TokenFactory tokens, CancellationToken cancellationToken)
    {
        var rotation = await refreshTokens.RotateAsync(request.RefreshToken, cancellationToken);
        if (rotation.Status != RefreshRotationStatus.Rotated || rotation.Token is null)
            return Unauthorized(SessionExpired);

        var user = await users.FindByIdAsync(rotation.UserId.ToString());
        if (user is null) return Unauthorized(SessionExpired);

        return Results.Ok(await tokens.CreateAccessAsync(user, rotation.Token));
    }

    private static async Task<IResult> LogoutAsync(RefreshRequest request, RefreshTokenService refreshTokens, CancellationToken cancellationToken)
    {
        await refreshTokens.RevokeAsync(request.RefreshToken, cancellationToken);
        return Results.NoContent();
    }

    private static async Task<IResult> LogoutAllAsync(ClaimsPrincipal principal, UserManager<PersonalHubUser> users, RefreshTokenService refreshTokens, CancellationToken cancellationToken)
    {
        var user = await FindCurrentAsync(principal, users);
        if (user is null) return Results.Unauthorized();

        await refreshTokens.RevokeAllAsync(user.Id, "logout-all", cancellationToken);
        await users.UpdateSecurityStampAsync(user);
        return Results.NoContent();
    }

    private static async Task<IResult> MeAsync(ClaimsPrincipal principal, UserManager<PersonalHubUser> users)
    {
        var user = await FindCurrentAsync(principal, users);
        if (user is null) return Results.Unauthorized();

        var roles = await users.GetRolesAsync(user);
        var logins = await users.GetLoginsAsync(user);
        var providers = logins.Select(login => login.LoginProvider.ToLowerInvariant()).ToList();
        var hasPassword = await users.HasPasswordAsync(user);
        if (hasPassword) providers.Insert(0, "password");
        return Results.Ok(new { data = new CurrentUserResponse(user.Id, user.Email, user.EmailConfirmed, roles.ToList(), hasPassword, providers) });
    }

    internal static async Task<PersonalHubUser?> FindCurrentAsync(ClaimsPrincipal principal, UserManager<PersonalHubUser> users)
    {
        var id = principal.FindFirstValue(JwtRegisteredClaimNames.Sub);
        return Guid.TryParse(id, out _) ? await users.FindByIdAsync(id!) : null;
    }

    internal static IResult IdentityProblem(IdentityResult result)
    {
        var errors = result.Errors
            .GroupBy(error => error.Code.StartsWith("Password", StringComparison.Ordinal) ? "password" : "email")
            .ToDictionary(group => group.Key, group => group.Select(error => error.Description).Distinct().ToArray());
        return Results.ValidationProblem(errors, title: "İstek doğrulaması başarısız oldu.");
    }

    private static IResult Unauthorized(string detail) =>
        Results.Problem(statusCode: StatusCodes.Status401Unauthorized, title: "Giriş başarısız", detail: detail);

    private static readonly PersonalHubUser DummyUser = new();
    private static readonly Lazy<string> DummyHash = new(() =>
        new PasswordHasher<PersonalHubUser>().HashPassword(DummyUser, Guid.NewGuid().ToString("N")));
}

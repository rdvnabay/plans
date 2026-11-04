using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;
using PersonalHub.Modules.Auth.Api.Endpoints.ConfirmEmail;
using PersonalHub.Modules.Auth.Api.Endpoints.ForgotPassword;
using PersonalHub.Modules.Auth.Api.Endpoints.GetAuthOptions;
using PersonalHub.Modules.Auth.Api.Endpoints.GetCurrentUser;
using PersonalHub.Modules.Auth.Api.Endpoints.GoogleSignIn;
using PersonalHub.Modules.Auth.Api.Endpoints.Login;
using PersonalHub.Modules.Auth.Api.Endpoints.Logout;
using PersonalHub.Modules.Auth.Api.Endpoints.LogoutAll;
using PersonalHub.Modules.Auth.Api.Endpoints.RefreshSession;
using PersonalHub.Modules.Auth.Api.Endpoints.Register;
using PersonalHub.Modules.Auth.Api.Endpoints.ResendConfirmation;
using PersonalHub.Modules.Auth.Api.Endpoints.ResetPassword;

namespace PersonalHub.Modules.Auth.Api.Endpoints;

/// <summary>
/// Maps the Auth HTTP surface; individual handlers live beside their endpoint definitions.
/// </summary>
internal static class AuthEndpoints
{
    internal const string CredentialsRateLimit = "auth";
    internal const string TokenRateLimit = "auth-token";

    internal static void Map(RouteGroupBuilder group)
    {
        group.MapGet("/options", GetAuthOptionsEndpoint.HandleAsync)
            .AllowAnonymous()
            .WithName("Auth_GetOptions");

        group.MapPost("/register", RegisterEndpoint.HandleAsync)
            .AllowAnonymous()
            .RequireRateLimiting(CredentialsRateLimit)
            .WithName("Auth_Register");

        group.MapPost("/login", LoginEndpoint.HandleAsync)
            .AllowAnonymous()
            .RequireRateLimiting(CredentialsRateLimit)
            .WithName("Auth_Login");

        group.MapPost("/google", GoogleSignInEndpoint.HandleAsync)
            .AllowAnonymous()
            .RequireRateLimiting(CredentialsRateLimit)
            .WithName("Auth_Google");

        group.MapPost("/refresh", RefreshSessionEndpoint.HandleAsync)
            .AllowAnonymous()
            .RequireRateLimiting(TokenRateLimit)
            .WithName("Auth_Refresh");

        group.MapPost("/logout", LogoutEndpoint.HandleAsync)
            .AllowAnonymous()
            .RequireRateLimiting(TokenRateLimit)
            .WithName("Auth_Logout");

        group.MapPost("/logout-all", LogoutAllEndpoint.HandleAsync)
            .RequireRateLimiting(TokenRateLimit)
            .WithName("Auth_LogoutAll");

        group.MapGet("/me", GetCurrentUserEndpoint.HandleAsync)
            .WithName("Auth_Me");

        group.MapPost("/forgot-password", ForgotPasswordEndpoint.HandleAsync)
            .AllowAnonymous()
            .RequireRateLimiting(CredentialsRateLimit)
            .WithName("Auth_ForgotPassword");

        group.MapPost("/reset-password", ResetPasswordEndpoint.HandleAsync)
            .AllowAnonymous()
            .RequireRateLimiting(CredentialsRateLimit)
            .WithName("Auth_ResetPassword");

        group.MapPost("/confirm-email", ConfirmEmailEndpoint.HandleAsync)
            .RequireRateLimiting(CredentialsRateLimit)
            .WithName("Auth_ConfirmEmail");

        group.MapPost("/resend-confirmation", ResendConfirmationEndpoint.HandleAsync)
            .RequireRateLimiting(CredentialsRateLimit)
            .WithName("Auth_ResendConfirmation");
    }
}

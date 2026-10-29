using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Auth.Application.Abstractions;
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
using PersonalHub.Modules.Auth.Application.Queries.GetCurrentUser;

namespace PersonalHub.Modules.Auth.Application;

public static class DependencyInjection
{
    /// <summary>
    /// Registers the auth use cases. The ports they depend on are bound by the module's infrastructure so the
    /// application project stays free of Identity and persistence types.
    /// </summary>
    public static IServiceCollection AddAuthModuleApplication(this IServiceCollection services)
    {
        services.AddScoped(provider => new RegisterCommandHandler(
            provider.GetRequiredService<IAccountStore>(),
            provider.GetRequiredService<IAccountCodes>(),
            provider.GetRequiredService<IAccountEmails>(),
            provider.GetRequiredService<IAuthTokens>()));
        services.AddScoped(provider => new LoginCommandHandler(
            provider.GetRequiredService<IAccountStore>(),
            provider.GetRequiredService<IAccountSignIn>(),
            provider.GetRequiredService<IAuthTokens>()));
        services.AddScoped(provider => new GoogleSignInCommandHandler(
            provider.GetRequiredService<IGoogleIdTokenValidator>(),
            provider.GetRequiredService<IAccountStore>(),
            provider.GetRequiredService<IAccountSecurity>(),
            provider.GetRequiredService<IRefreshTokenStore>(),
            provider.GetRequiredService<IAuthTokens>()));
        services.AddScoped(provider => new RefreshSessionCommandHandler(
            provider.GetRequiredService<IRefreshTokenStore>(),
            provider.GetRequiredService<IAuthTokens>()));
        services.AddScoped(provider => new LogoutCommandHandler(
            provider.GetRequiredService<IRefreshTokenStore>()));
        services.AddScoped(provider => new LogoutAllCommandHandler(
            provider.GetRequiredService<IAccountStore>(),
            provider.GetRequiredService<IAccountSecurity>(),
            provider.GetRequiredService<IRefreshTokenStore>()));
        services.AddScoped(provider => new ForgotPasswordCommandHandler(
            provider.GetRequiredService<IAccountStore>(),
            provider.GetRequiredService<IAccountSignIn>(),
            provider.GetRequiredService<IAccountCodes>(),
            provider.GetRequiredService<IAccountEmails>()));
        services.AddScoped(provider => new ResetPasswordCommandHandler(
            provider.GetRequiredService<IAccountStore>(),
            provider.GetRequiredService<IAccountSecurity>(),
            provider.GetRequiredService<IAccountCodes>(),
            provider.GetRequiredService<IRefreshTokenStore>(),
            provider.GetRequiredService<IAuthTokens>()));
        services.AddScoped(provider => new ConfirmEmailCommandHandler(
            provider.GetRequiredService<IAccountStore>(),
            provider.GetRequiredService<IAccountSecurity>(),
            provider.GetRequiredService<IAccountCodes>()));
        services.AddScoped(provider => new ResendConfirmationCommandHandler(
            provider.GetRequiredService<IAccountStore>(),
            provider.GetRequiredService<IAccountCodes>(),
            provider.GetRequiredService<IAccountEmails>()));
        services.AddScoped(provider => new GetCurrentUserQueryHandler(
            provider.GetRequiredService<IAccountStore>()));
        return services;
    }
}

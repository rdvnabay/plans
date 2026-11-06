using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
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
using PersonalHub.Modules.Auth.Application.Contracts;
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
        services.AddCommandHandler<RegisterCommand, TokenResponse, RegisterCommandHandler>();
        services.AddCommandHandler<LoginCommand, TokenResponse, LoginCommandHandler>();
        services.AddCommandHandler<GoogleSignInCommand, TokenResponse, GoogleSignInCommandHandler>();
        services.AddCommandHandler<RefreshSessionCommand, TokenResponse, RefreshSessionCommandHandler>();
        services.AddCommandHandler<LogoutCommand, LogoutCommandHandler>();
        services.AddCommandHandler<LogoutAllCommand, LogoutAllCommandHandler>();
        services.AddCommandHandler<ForgotPasswordCommand, ForgotPasswordCommandHandler>();
        services.AddCommandHandler<ResetPasswordCommand, TokenResponse, ResetPasswordCommandHandler>();
        services.AddCommandHandler<ConfirmEmailCommand, ConfirmEmailCommandHandler>();
        services.AddCommandHandler<ResendConfirmationCommand, ResendConfirmationCommandHandler>();
        services.AddQueryHandler<GetCurrentUserQuery, CurrentUserDto?, GetCurrentUserQueryHandler>();

        return services;
    }
}

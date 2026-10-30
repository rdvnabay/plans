using FluentValidation;
using Microsoft.Extensions.DependencyInjection;

namespace PersonalHub.BuildingBlocks.Application;

/// <summary>
/// Use case handler'larını somut tipten ayırıp doğrulama decorator'ı ile kaydeder.
/// Kayıt, modülün Application DI giriş noktasında use case başına tek satırdır.
/// Decorator yalnız container'da kayıtlı validator'ı çalıştırır; komut/query validator'ı modülün
/// Application DI girişinde kaydedilir (tek tek <c>AddScoped&lt;IValidator&lt;TCommand&gt;, TCommandValidator&gt;</c>
/// veya Application assembly'sini tarayan bir <c>AddValidatorsFromAssembly</c> çağrısıyla).
/// </summary>
public static class UseCaseRegistration
{
    public static IServiceCollection AddCommandHandler<TCommand, THandler>(this IServiceCollection services)
        where TCommand : ICommand
        where THandler : class, ICommandHandler<TCommand>
    {
        services.AddScoped<THandler>();
        services.AddScoped<ICommandHandler<TCommand>>(provider => new ValidatingCommandHandler<TCommand>(
            provider.GetRequiredService<THandler>(),
            provider.GetServices<IValidator<TCommand>>()));

        return services;
    }

    public static IServiceCollection AddCommandHandler<TCommand, TResult, THandler>(this IServiceCollection services)
        where TCommand : ICommand<TResult>
        where THandler : class, ICommandHandler<TCommand, TResult>
    {
        services.AddScoped<THandler>();
        services.AddScoped<ICommandHandler<TCommand, TResult>>(provider => new ValidatingCommandHandler<TCommand, TResult>(
            provider.GetRequiredService<THandler>(),
            provider.GetServices<IValidator<TCommand>>()));

        return services;
    }

    public static IServiceCollection AddQueryHandler<TQuery, TResponse, THandler>(this IServiceCollection services)
        where TQuery : IQuery<TResponse>
        where THandler : class, IQueryHandler<TQuery, TResponse>
    {
        services.AddScoped<THandler>();
        services.AddScoped<IQueryHandler<TQuery, TResponse>>(provider => new ValidatingQueryHandler<TQuery, TResponse>(
            provider.GetRequiredService<THandler>(),
            provider.GetServices<IValidator<TQuery>>()));

        return services;
    }
}

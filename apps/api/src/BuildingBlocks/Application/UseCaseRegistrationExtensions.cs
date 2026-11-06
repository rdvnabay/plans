using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application.Validation;

namespace PersonalHub.BuildingBlocks.Application;

public static class UseCaseRegistrationExtensions
{
    public static IServiceCollection AddCommandHandler<TCommand, THandler>(
        this IServiceCollection services)
        where TCommand : class, ICommand
        where THandler : class, ICommandHandler<TCommand>
    {
        services.AddScoped<THandler>();
        services.AddScoped<ICommandHandler<TCommand>>(provider =>
            new ValidationCommandHandlerDecorator<TCommand>(
                provider.GetRequiredService<THandler>(),
                provider.GetServices<IValidator<TCommand>>()));

        return services;
    }

    public static IServiceCollection AddCommandHandler<TCommand, THandler>(
        this IServiceCollection services,
        Func<IServiceProvider, THandler> handlerFactory)
        where TCommand : class, ICommand
        where THandler : class, ICommandHandler<TCommand>
    {
        services.AddScoped(handlerFactory);
        services.AddScoped<ICommandHandler<TCommand>>(provider =>
            new ValidationCommandHandlerDecorator<TCommand>(
                provider.GetRequiredService<THandler>(),
                provider.GetServices<IValidator<TCommand>>()));

        return services;
    }

    public static IServiceCollection AddCommandHandler<TCommand, TResult, THandler>(
        this IServiceCollection services)
        where TCommand : class, ICommand<TResult>
        where THandler : class, ICommandHandler<TCommand, TResult>
    {
        services.AddScoped<THandler>();
        services.AddScoped<ICommandHandler<TCommand, TResult>>(provider =>
            new ValidationResultCommandHandlerDecorator<TCommand, TResult>(
                provider.GetRequiredService<THandler>(),
                provider.GetServices<IValidator<TCommand>>()));

        return services;
    }

    public static IServiceCollection AddCommandHandler<TCommand, TResult, THandler>(
        this IServiceCollection services,
        Func<IServiceProvider, THandler> handlerFactory)
        where TCommand : class, ICommand<TResult>
        where THandler : class, ICommandHandler<TCommand, TResult>
    {
        services.AddScoped(handlerFactory);
        services.AddScoped<ICommandHandler<TCommand, TResult>>(provider =>
            new ValidationResultCommandHandlerDecorator<TCommand, TResult>(
                provider.GetRequiredService<THandler>(),
                provider.GetServices<IValidator<TCommand>>()));

        return services;
    }

    public static IServiceCollection AddQueryHandler<TQuery, TResponse, THandler>(
        this IServiceCollection services)
        where TQuery : class, IQuery<TResponse>
        where THandler : class, IQueryHandler<TQuery, TResponse>
    {
        services.AddScoped<THandler>();
        services.AddScoped<IQueryHandler<TQuery, TResponse>>(provider =>
            new ValidationQueryHandlerDecorator<TQuery, TResponse>(
                provider.GetRequiredService<THandler>(),
                provider.GetServices<IValidator<TQuery>>()));

        return services;
    }
}

using FluentValidation;
using Microsoft.Extensions.DependencyInjection;

namespace PersonalHub.BuildingBlocks.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddCommandHandler<TCommand, THandler>(
        this IServiceCollection services)
        where TCommand : ICommand
        where THandler : class, ICommandHandler<TCommand>
    {
        services.AddScoped<THandler>();
        services.AddScoped<ICommandHandler<TCommand>>(provider =>
            new ValidatingCommandHandler<TCommand>(
                provider.GetRequiredService<THandler>(),
                provider.GetService<IValidator<TCommand>>()));
        return services;
    }

    public static IServiceCollection AddCommandHandler<TCommand, TResult, THandler>(
        this IServiceCollection services)
        where TCommand : ICommand<TResult>
        where THandler : class, ICommandHandler<TCommand, TResult>
    {
        services.AddScoped<THandler>();
        services.AddScoped<ICommandHandler<TCommand, TResult>>(provider =>
            new ValidatingCommandHandler<TCommand, TResult>(
                provider.GetRequiredService<THandler>(),
                provider.GetService<IValidator<TCommand>>()));
        return services;
    }

    public static IServiceCollection AddQueryHandler<TQuery, TResponse, THandler>(
        this IServiceCollection services)
        where TQuery : IQuery<TResponse>
        where THandler : class, IQueryHandler<TQuery, TResponse>
    {
        services.AddScoped<THandler>();
        services.AddScoped<IQueryHandler<TQuery, TResponse>>(provider =>
            new ValidatingQueryHandler<TQuery, TResponse>(
                provider.GetRequiredService<THandler>(),
                provider.GetService<IValidator<TQuery>>()));
        return services;
    }
}

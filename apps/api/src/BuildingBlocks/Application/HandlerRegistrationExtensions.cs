using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application.Validation;

namespace PersonalHub.BuildingBlocks.Application;

public static class HandlerRegistrationExtensions
{
    public static IServiceCollection AddCommandHandler<TCommand, THandler>(this IServiceCollection services)
        where TCommand : ICommand
        where THandler : class, ICommandHandler<TCommand>
    {
        services.AddScoped<THandler>();
        services.AddScoped<ICommandHandler<TCommand>>(provider =>
            new ValidatingCommandHandler<TCommand>(
                provider.GetRequiredService<THandler>(),
                provider.GetServices<IValidator<TCommand>>()));

        return services;
    }

    public static IServiceCollection AddCommandHandler<TCommand, TResult, THandler>(this IServiceCollection services)
        where TCommand : ICommand<TResult>
        where THandler : class, ICommandHandler<TCommand, TResult>
    {
        services.AddScoped<THandler>();
        services.AddScoped<ICommandHandler<TCommand, TResult>>(provider =>
            new ValidatingResultCommandHandler<TCommand, TResult>(
                provider.GetRequiredService<THandler>(),
                provider.GetServices<IValidator<TCommand>>()));

        return services;
    }

    public static IServiceCollection AddQueryHandler<TQuery, TResult, THandler>(this IServiceCollection services)
        where TQuery : IQuery<TResult>
        where THandler : class, IQueryHandler<TQuery, TResult>
    {
        services.AddScoped<THandler>();
        services.AddScoped<IQueryHandler<TQuery, TResult>>(provider =>
            new ValidatingQueryHandler<TQuery, TResult>(
                provider.GetRequiredService<THandler>(),
                provider.GetServices<IValidator<TQuery>>()));

        return services;
    }
}

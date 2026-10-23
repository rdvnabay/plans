namespace PersonalHub.BuildingBlocks.Application;

public sealed class Dispatcher(IServiceProvider services) : IDispatcher
{
    public Task DispatchAsync<TCommand>(TCommand command, CancellationToken cancellationToken = default) where TCommand : ICommand
    {
        var handler = services.GetService(typeof(ICommandHandler<TCommand>)) as ICommandHandler<TCommand>
            ?? throw new InvalidOperationException($"No handler registered for {typeof(TCommand).Name}.");
        return handler.HandleAsync(command, cancellationToken);
    }

    public Task<TResult> DispatchAsync<TQuery, TResult>(TQuery query, CancellationToken cancellationToken = default) where TQuery : IQuery<TResult>
    {
        var handler = services.GetService(typeof(IQueryHandler<TQuery, TResult>)) as IQueryHandler<TQuery, TResult>
            ?? throw new InvalidOperationException($"No handler registered for {typeof(TQuery).Name}.");
        return handler.HandleAsync(query, cancellationToken);
    }
}

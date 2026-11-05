namespace PersonalHub.BuildingBlocks.Application;

/// <summary>Defines a handler for a command without a return value.</summary>
public interface ICommandHandler<in TCommand>
    where TCommand : ICommand
{
    Task HandleAsync(
        TCommand command,
        CancellationToken cancellationToken = default);
}

/// <summary>Defines a handler for a command that returns a typed result.</summary>
public interface ICommandHandler<in TCommand, TResult>
    where TCommand : ICommand<TResult>
{
    Task<TResult> HandleAsync(
        TCommand command,
        CancellationToken cancellationToken = default);
}

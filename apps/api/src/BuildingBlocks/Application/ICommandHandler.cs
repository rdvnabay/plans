namespace PersonalHub.BuildingBlocks.Application;

/// <summary>Sonuç döndürmeyen komutun tek use case handler'ı.</summary>
public interface ICommandHandler<in TCommand> where TCommand : ICommand
{
    Task<Result> HandleAsync(TCommand command, CancellationToken cancellationToken);
}

/// <summary>Yeni kimlik döndüren komutun tek use case handler'ı.</summary>
public interface ICommandHandler<in TCommand, TResult> where TCommand : ICommand<TResult>
{
    Task<Result<TResult>> HandleAsync(TCommand command, CancellationToken cancellationToken);
}

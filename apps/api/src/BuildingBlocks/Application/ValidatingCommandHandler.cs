using FluentValidation;

namespace PersonalHub.BuildingBlocks.Application;

// Handler'ı sarmalar; doğrulama handler'ın içinde değil burada çalışır (ADR 0011, madde 4).
internal sealed class ValidatingCommandHandler<TCommand>(
    ICommandHandler<TCommand> inner,
    IEnumerable<IValidator<TCommand>> validators) : ICommandHandler<TCommand>
    where TCommand : ICommand
{
    public async Task<Result> HandleAsync(TCommand command, CancellationToken cancellationToken)
    {
        await UseCaseValidation.ValidateAsync(validators, command, cancellationToken);
        return await inner.HandleAsync(command, cancellationToken);
    }
}

internal sealed class ValidatingCommandHandler<TCommand, TResult>(
    ICommandHandler<TCommand, TResult> inner,
    IEnumerable<IValidator<TCommand>> validators) : ICommandHandler<TCommand, TResult>
    where TCommand : ICommand<TResult>
{
    public async Task<Result<TResult>> HandleAsync(TCommand command, CancellationToken cancellationToken)
    {
        await UseCaseValidation.ValidateAsync(validators, command, cancellationToken);
        return await inner.HandleAsync(command, cancellationToken);
    }
}

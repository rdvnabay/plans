using FluentValidation;

namespace PersonalHub.BuildingBlocks.Application.Validation;

internal sealed class ValidatingQueryHandler<TQuery, TResult>(
    IQueryHandler<TQuery, TResult> inner,
    IEnumerable<IValidator<TQuery>> validators) : IQueryHandler<TQuery, TResult>
    where TQuery : IQuery<TResult>
{
    public async Task<TResult> HandleAsync(TQuery query, CancellationToken cancellationToken)
    {
        var failures = await ValidatorExecutor.ValidateAsync(query, validators, cancellationToken);

        if (failures.Count > 0)
            throw new ValidationException(failures);

        return await inner.HandleAsync(query, cancellationToken);
    }
}

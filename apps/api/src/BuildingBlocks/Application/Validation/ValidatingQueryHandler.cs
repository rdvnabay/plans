using FluentValidation;
using FluentValidation.Results;

namespace PersonalHub.BuildingBlocks.Application.Validation;

internal sealed class ValidatingQueryHandler<TQuery, TResult>(
    IQueryHandler<TQuery, TResult> inner,
    IEnumerable<IValidator<TQuery>> validators) : IQueryHandler<TQuery, TResult>
    where TQuery : IQuery<TResult>
{
    public async Task<TResult> HandleAsync(TQuery query, CancellationToken cancellationToken)
    {
        var failures = await ValidateAsync(query, validators, cancellationToken);

        if (failures.Count > 0)
            throw new ValidationException(failures);

        return await inner.HandleAsync(query, cancellationToken);
    }

    private static async Task<List<ValidationFailure>> ValidateAsync(
        TQuery query,
        IEnumerable<IValidator<TQuery>> validators,
        CancellationToken cancellationToken)
    {
        var failures = new List<ValidationFailure>();

        foreach (var validator in validators)
        {
            var result = await validator.ValidateAsync(query, cancellationToken);
            failures.AddRange(result.Errors);
        }

        return failures;
    }
}

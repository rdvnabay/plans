namespace PersonalHub.BuildingBlocks.Application.Validation;

internal static class ValidatorExecutor
{
    public static async Task<List<FluentValidation.Results.ValidationFailure>> ValidateAsync<TMessage>(
        TMessage message,
        IEnumerable<FluentValidation.IValidator<TMessage>> validators,
        CancellationToken cancellationToken)
    {
        var failures = new List<FluentValidation.Results.ValidationFailure>();

        foreach (var validator in validators)
        {
            var result = await validator.ValidateAsync(message, cancellationToken);
            failures.AddRange(result.Errors);
        }

        return failures;
    }
}

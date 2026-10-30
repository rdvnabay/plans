using FluentValidation;
using FluentValidation.Results;

namespace PersonalHub.BuildingBlocks.Application;

// Doğrulama handler'ın içinde değil decorator'da çalışır: handler yalnız orkestrasyon yapar,
// komut/query kuralı tek yerde kalır ve hata mevcut ValidationProblemDetails biçimine düşer.
internal static class UseCaseValidation
{
    internal static async Task ValidateAsync<T>(
        IEnumerable<IValidator<T>> validators,
        T instance,
        CancellationToken cancellationToken)
    {
        var failures = new List<ValidationFailure>();

        foreach (var validator in validators)
        {
            var result = await validator.ValidateAsync(instance, cancellationToken);
            failures.AddRange(result.Errors);
        }

        if (failures.Count > 0)
            throw new ValidationException(failures);
    }
}

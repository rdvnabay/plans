namespace PersonalHub.BuildingBlocks.Application.Exceptions;

/// <summary>
/// Kullanıcı girdisinin alan bazında reddedildiğini taşır (400 + <c>errors</c>). Alan adı istekteki adla aynıdır;
/// metinler çağıran use case tarafından üretilir ve doğrudan kullanıcıya gösterilebilir olmalıdır.
/// <para>
/// Doğrulama hattında (FluentValidation) reddedilen girdi ayrı bir istisna ile, use case içinde reddedilen girdi bu
/// istisna ile bildirilir; ikisi de aynı <c>ValidationProblemDetails</c> gövdesine eşlenir.
/// </para>
/// </summary>
public sealed class UseCaseValidationException(IReadOnlyDictionary<string, string[]> errors)
    : Exception("One or more validation errors occurred.")
{
    public IReadOnlyDictionary<string, string[]> Errors { get; } = errors;
}

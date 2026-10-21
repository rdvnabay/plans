using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.AspNetCore.Mvc.ModelBinding.Metadata;

namespace PersonalHub.Api.ErrorHandling;

/// <summary>
/// Turkish, client-safe messages for route, query and body binding errors (API-02). The field is named by the
/// <c>errors</c> key, so messages carry neither the field name nor the submitted value, and JSON reader errors do not
/// expose type names or positions (SEC-06).
/// </summary>
public static class RequestBindingMessages
{
    public const string UnreadableValue = "Gönderilen veri okunamadı. Biçimini kontrol edin.";
    private const string InvalidValue = "Gönderilen değer geçersiz.";
    private const string TooManyErrors = "Çok fazla hatalı alan gönderildi.";

    public static IMvcBuilder AddTurkishRequestBindingMessages(this IMvcBuilder builder) => builder
        .AddMvcOptions(options => Apply(options.ModelBindingMessageProvider))
        .AddJsonOptions(options => options.AllowInputFormatterExceptionMessages = false);

    /// <summary>
    /// Copies the binding errors, giving the ones that carry only an exception (JSON reader errors, the error limit) a
    /// Turkish message; otherwise the framework would fall back to an English default.
    /// </summary>
    public static ModelStateDictionary WithReadableMessages(ModelStateDictionary source)
    {
        var target = new ModelStateDictionary(source.MaxAllowedErrors);
        foreach (var (key, entry) in source)
        {
            foreach (var error in entry.Errors)
                target.AddModelError(key, MessageOf(error));
        }

        return target;
    }

    private static string MessageOf(ModelError error) => error switch
    {
        { ErrorMessage.Length: > 0 } => error.ErrorMessage,
        { Exception: TooManyModelErrorsException } => TooManyErrors,
        _ => UnreadableValue,
    };

    private static void Apply(DefaultModelBindingMessageProvider messages)
    {
        messages.SetMissingBindRequiredValueAccessor(_ => "Bu değer gönderilmeli.");
        messages.SetMissingKeyOrValueAccessor(() => "Anahtar ve değer birlikte gönderilmeli.");
        messages.SetMissingRequestBodyRequiredValueAccessor(() => "İstek gövdesi boş olamaz.");
        messages.SetValueMustNotBeNullAccessor(_ => "Bu alan boş bırakılamaz.");
        messages.SetAttemptedValueIsInvalidAccessor((_, _) => InvalidValue);
        messages.SetNonPropertyAttemptedValueIsInvalidAccessor(_ => InvalidValue);
        messages.SetUnknownValueIsInvalidAccessor(_ => InvalidValue);
        messages.SetNonPropertyUnknownValueIsInvalidAccessor(() => InvalidValue);
        messages.SetValueIsInvalidAccessor(_ => InvalidValue);
        messages.SetValueMustBeANumberAccessor(_ => "Değer bir sayı olmalı.");
        messages.SetNonPropertyValueMustBeANumberAccessor(() => "Değer bir sayı olmalı.");
    }
}

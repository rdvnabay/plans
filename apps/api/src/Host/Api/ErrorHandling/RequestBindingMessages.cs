using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Infrastructure;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.AspNetCore.Mvc.ModelBinding.Metadata;
using PersonalHub.Api.Observability;

namespace PersonalHub.Api.ErrorHandling;

/// <summary>
/// Client-safe messages for route, query and body binding errors (API-02). The field is named by the
/// <c>errors</c> key, so messages carry neither the field name nor the submitted value, and JSON reader errors do not
/// expose type names or positions (SEC-06). Texts come from <see cref="ProblemMessages"/> and follow
/// <c>Accept-Language</c>; the accessors read the message per request, so the middleware's culture applies.
/// </summary>
public static class RequestBindingMessages
{
    /// <summary>Sets the binding messages and the invalid model state response (400 validation problem details).</summary>
    public static IMvcBuilder AddLocalizedRequestBindingMessages(this IMvcBuilder builder)
    {
        builder.Services.Configure<ApiBehaviorOptions>(options => options.InvalidModelStateResponseFactory = CreateInvalidModelStateResponse);
        return builder
            .AddMvcOptions(options => Apply(options.ModelBindingMessageProvider))
            .AddJsonOptions(options => options.AllowInputFormatterExceptionMessages = false);
    }

    private static BadRequestObjectResult CreateInvalidModelStateResponse(ActionContext context)
    {
        var problemDetailsFactory = context.HttpContext.RequestServices.GetRequiredService<ProblemDetailsFactory>();
        var problem = problemDetailsFactory.CreateValidationProblemDetails(
            context.HttpContext,
            WithReadableMessages(context.ModelState),
            StatusCodes.Status400BadRequest);
        problem.Title = ProblemMessages.Get(ProblemText.ValidationTitle);
        problem.Extensions["traceId"] = RequestTraceId.Get(context.HttpContext);

        return new BadRequestObjectResult(problem)
        {
            ContentTypes = { "application/problem+json" }
        };
    }

    // Copies the binding errors, giving the ones that carry only an exception (JSON reader errors, the error limit) a
    // safe message; otherwise the framework would fall back to an English default.
    private static ModelStateDictionary WithReadableMessages(ModelStateDictionary source)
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
        { Exception: TooManyModelErrorsException } => ProblemMessages.Get(ProblemText.BindingTooManyErrors),
        _ => ProblemMessages.Get(ProblemText.UnreadableDetail),
    };

    private static void Apply(DefaultModelBindingMessageProvider messages)
    {
        messages.SetMissingBindRequiredValueAccessor(_ => ProblemMessages.Get(ProblemText.BindingMissingRequired));
        messages.SetMissingKeyOrValueAccessor(() => ProblemMessages.Get(ProblemText.BindingMissingKeyOrValue));
        messages.SetMissingRequestBodyRequiredValueAccessor(() => ProblemMessages.Get(ProblemText.BindingMissingBody));
        messages.SetValueMustNotBeNullAccessor(_ => ProblemMessages.Get(ProblemText.BindingValueMustNotBeNull));
        messages.SetAttemptedValueIsInvalidAccessor((_, _) => ProblemMessages.Get(ProblemText.BindingInvalidValue));
        messages.SetNonPropertyAttemptedValueIsInvalidAccessor(_ => ProblemMessages.Get(ProblemText.BindingInvalidValue));
        messages.SetUnknownValueIsInvalidAccessor(_ => ProblemMessages.Get(ProblemText.BindingInvalidValue));
        messages.SetNonPropertyUnknownValueIsInvalidAccessor(() => ProblemMessages.Get(ProblemText.BindingInvalidValue));
        messages.SetValueIsInvalidAccessor(_ => ProblemMessages.Get(ProblemText.BindingInvalidValue));
        messages.SetValueMustBeANumberAccessor(_ => ProblemMessages.Get(ProblemText.BindingValueMustBeNumber));
        messages.SetNonPropertyValueMustBeANumberAccessor(() => ProblemMessages.Get(ProblemText.BindingValueMustBeNumber));
    }
}

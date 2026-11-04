using FluentValidation;
using FluentValidation.Results;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PersonalHub.Api.Identity;
using PersonalHub.Api.Observability;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.BuildingBlocks.Domain;
using PersonalHub.BuildingBlocks.Web;

namespace PersonalHub.Api.ErrorHandling;

/// <summary>
/// The single place that turns an exception into Problem Details. Expected business failures arrive as
/// <see cref="UseCaseException"/> (status, <c>code</c> and <c>params</c> come from its <see cref="Error"/>); everything
/// else is mapped to a generic code so no internal message reaches the client. Titles and details come from
/// <see cref="ProblemMessages"/> and follow <c>Accept-Language</c>.
/// </summary>
public sealed class GlobalExceptionHandler(
    IProblemDetailsService problemDetailsService,
    ILogger<GlobalExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        var description = Describe(exception);

        if (description.Status >= StatusCodes.Status500InternalServerError)
            logger.LogError(exception, "İşlenmeyen API hatası türü {ExceptionType}. TraceId: {TraceId}", exception.GetType().Name, RequestTraceId.Get(httpContext));
        else
            logger.LogInformation("İstek {StatusCode} ile tamamlandı. Hata türü {ExceptionType}. TraceId: {TraceId}", description.Status, exception.GetType().Name, RequestTraceId.Get(httpContext));

        httpContext.Response.StatusCode = description.Status;

        return await problemDetailsService.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = httpContext,
            ProblemDetails = CreateProblem(httpContext, description),
            Exception = exception
        });
    }

    private static ProblemDescription Describe(Exception exception) => exception switch
    {
        UseCaseException useCase => FromError(useCase.Error),
        ValidationException validation => ValidationProblem(GroupByField(validation.Errors)),
        UseCaseValidationException useCaseValidation => ValidationProblem(ToDictionary(useCaseValidation.Errors)),
        PersonalHub.BuildingBlocks.Web.MissingUserIdentityException => FromError(CommonErrors.Unauthorized),
        PersonalHub.Modules.Exams.Application.ExamAccessDeniedException or ForbiddenAccessException => FromError(CommonErrors.Forbidden),
        PersonalHub.Modules.Exams.Domain.DuplicateExamTopicException => new ProblemDescription(
            StatusCodes.Status409Conflict,
            ProblemMessages.Get(ProblemText.AlreadyExistsTitle),
            ProblemMessages.Get(ProblemText.AlreadyExistsDetail),
            CommonErrors.Conflict.Code),
        DuplicateEntityException => new ProblemDescription(
            StatusCodes.Status409Conflict,
            ProblemMessages.Get(ProblemText.AlreadyExistsTitle),
            ProblemMessages.Get(ProblemText.AlreadyExistsDetail),
            CommonErrors.Conflict.Code),
        DomainRuleViolationException => new ProblemDescription(
            StatusCodes.Status400BadRequest,
            ProblemMessages.Get(ProblemText.RuleTitle),
            ProblemMessages.Get(ProblemText.RuleDetail),
            CommonErrors.Invalid.Code),
        ConflictException or DbUpdateConcurrencyException => FromError(CommonErrors.Conflict),
        KeyNotFoundException => FromError(CommonErrors.NotFound),
        ArgumentException => new ProblemDescription(
            StatusCodes.Status400BadRequest,
            ProblemMessages.Get(ProblemText.BadRequestTitle),
            ProblemMessages.Get(ProblemText.BadRequestDetail),
            CommonErrors.Invalid.Code),
        BadHttpRequestException badRequest => FromStatus(badRequest.StatusCode),
        _ => FromError(CommonErrors.Unexpected),
    };

    private static ProblemDescription FromError(Error error)
    {
        var (title, detail) = ProblemMessages.For(error);
        return new ProblemDescription(ProblemDefaults.StatusFor(error.Type), title, detail, error.Code, error.Params);
    }

    private static ProblemDescription FromStatus(int status)
    {
        var (title, detail) = ProblemMessages.ForStatus(status);
        var code = status >= StatusCodes.Status500InternalServerError ? CommonErrors.Unexpected.Code : CommonErrors.Invalid.Code;
        return new ProblemDescription(status, title, detail, code);
    }

    private static ProblemDescription ValidationProblem(Dictionary<string, string[]> errors) => new(
        StatusCodes.Status400BadRequest,
        ProblemMessages.Get(ProblemText.ValidationTitle),
        ProblemMessages.Get(ProblemText.ValidationDetail),
        CommonErrors.ValidationFailed.Code,
        Errors: errors);

    private static ProblemDetails CreateProblem(HttpContext httpContext, ProblemDescription description)
    {
        ProblemDetails problem = description.Errors is { } errors
            ? new ValidationProblemDetails(errors)
            : new ProblemDetails();

        problem.Status = description.Status;
        problem.Title = description.Title;
        problem.Detail = description.Detail;
        problem.Type = ProblemDefaults.TypeFor(description.Status);
        problem.Instance = httpContext.Request.Path;
        problem.Extensions["traceId"] = RequestTraceId.Get(httpContext);
        problem.Extensions["code"] = description.Code;

        if (description.Params is { Count: > 0 })
            problem.Extensions["params"] = description.Params;

        return problem;
    }

    private static Dictionary<string, string[]> GroupByField(IEnumerable<ValidationFailure> failures) =>
        failures
            .GroupBy(failure => failure.PropertyName, StringComparer.Ordinal)
            .ToDictionary(
                group => group.Key,
                group => group.Select(failure => failure.ErrorMessage).Distinct(StringComparer.Ordinal).ToArray(),
                StringComparer.Ordinal);

    private static Dictionary<string, string[]> ToDictionary(IReadOnlyDictionary<string, string[]> errors) =>
        errors.ToDictionary(pair => pair.Key, pair => pair.Value, StringComparer.Ordinal);

    /// <summary>One exception's status, text and machine-readable contract fields.</summary>
    private sealed record ProblemDescription(
        int Status,
        string Title,
        string Detail,
        string Code,
        IReadOnlyDictionary<string, object?>? Params = null,
        Dictionary<string, string[]>? Errors = null);
}

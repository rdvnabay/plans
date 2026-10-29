using FluentValidation;
using FluentValidation.Results;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PersonalHub.Api.Identity;
using PersonalHub.Api.Observability;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.BuildingBlocks.Domain;
using PersonalHub.BuildingBlocks.Web;

namespace PersonalHub.Api.ErrorHandling;

public sealed class GlobalExceptionHandler(
    IProblemDetailsService problemDetailsService,
    ILogger<GlobalExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        var (status, title, detail, code) = exception switch
        {
            ValidationException => (StatusCodes.Status400BadRequest, "İstek doğrulaması başarısız oldu.", "Gönderilen alanları kontrol edin.", CommonErrors.ValidationFailed.Code),
            MissingUserIdentityException => (StatusCodes.Status401Unauthorized, "Kimlik doğrulaması gerekli.", "Oturum açıp tekrar deneyin.", CommonErrors.Unauthorized.Code),
            PersonalHub.Modules.Exams.Application.ExamAccessDeniedException or ForbiddenAccessException => (StatusCodes.Status403Forbidden, "Bu işlem için yetkiniz yok.", "Bu kaynağa erişim izniniz bulunmuyor.", CommonErrors.Forbidden.Code),
            PersonalHub.Modules.Exams.Domain.DuplicateExamTopicException => (StatusCodes.Status409Conflict, "Kayıt zaten var.", "Aynı kayıt daha önce eklenmiş.", CommonErrors.Conflict.Code),
            PersonalHub.BuildingBlocks.Domain.DomainRuleViolationException => (StatusCodes.Status400BadRequest, "İşleme izin verilmiyor.", "Kaydın mevcut durumu bu işleme izin vermiyor.", CommonErrors.Invalid.Code),
            ConflictException or DbUpdateConcurrencyException => (StatusCodes.Status409Conflict, "Kayıt başka bir yerde değişti.", "Güncel hali alıp tekrar deneyin.", CommonErrors.Conflict.Code),
            KeyNotFoundException => (StatusCodes.Status404NotFound, "Kayıt bulunamadı.", "İstenen kaynak bulunamadı.", CommonErrors.NotFound.Code),
            ArgumentException => (StatusCodes.Status400BadRequest, "İstek geçersiz.", "Gönderilen değerleri kontrol edin.", CommonErrors.Invalid.Code),
            BadHttpRequestException badRequest => (
                badRequest.StatusCode,
                badRequest.StatusCode switch
                {
                    StatusCodes.Status413PayloadTooLarge => "İstek boyutu çok büyük.",
                    StatusCodes.Status415UnsupportedMediaType => "Desteklenmeyen içerik türü.",
                    _ when badRequest.StatusCode < StatusCodes.Status500InternalServerError => "İstek geçersiz.",
                    _ => "Beklenmeyen bir hata oluştu."
                },
                badRequest.StatusCode switch
                {
                    StatusCodes.Status413PayloadTooLarge => "Gönderilen veri izin verilen sınırı aşıyor.",
                    StatusCodes.Status415UnsupportedMediaType => "İçerik türünü kontrol edin.",
                    _ when badRequest.StatusCode < StatusCodes.Status500InternalServerError => "Gönderilen veri okunamadı. Biçimini kontrol edin.",
                    _ => "İşlem şu anda tamamlanamıyor."
                },
                badRequest.StatusCode >= StatusCodes.Status500InternalServerError
                    ? CommonErrors.Unexpected.Code
                    : CommonErrors.Invalid.Code),
            _ => (StatusCodes.Status500InternalServerError, "Beklenmeyen bir hata oluştu.", "İşlem şu anda tamamlanamıyor.", CommonErrors.Unexpected.Code)
        };

        if (status >= StatusCodes.Status500InternalServerError)
            logger.LogError(exception, "İşlenmeyen API hatası türü {ExceptionType}. TraceId: {TraceId}", exception.GetType().Name, RequestTraceId.Get(httpContext));
        else
            logger.LogInformation("İstek {StatusCode} ile tamamlandı. Hata türü {ExceptionType}. TraceId: {TraceId}", status, exception.GetType().Name, RequestTraceId.Get(httpContext));

        httpContext.Response.StatusCode = status;

        var problem = CreateProblem(exception, httpContext, status, title, detail, code);
        return await problemDetailsService.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = httpContext,
            ProblemDetails = problem,
            Exception = exception
        });
    }

    private static ProblemDetails CreateProblem(
        Exception exception,
        HttpContext httpContext,
        int status,
        string title,
        string detail,
        string code)
    {
        ProblemDetails problem = exception is ValidationException validationException
            ? CreateValidationProblem(validationException, httpContext, title)
            : new ProblemDetails
            {
                Status = status,
                Title = title,
                Detail = detail,
                Type = ProblemDefaults.TypeFor(status),
                Instance = httpContext.Request.Path
            };

        problem.Extensions["traceId"] = RequestTraceId.Get(httpContext);
        problem.Extensions["code"] = code;

        return problem;
    }

    private static ValidationProblemDetails CreateValidationProblem(
        ValidationException exception,
        HttpContext httpContext,
        string title)
    {
        var errors = exception.Errors
            .GroupBy(failure => failure.PropertyName)
            .ToDictionary(group => group.Key, group => group.Select(failure => failure.ErrorMessage).Distinct().ToArray());

        return new ValidationProblemDetails(errors)
        {
            Status = StatusCodes.Status400BadRequest,
            Title = title,
            Type = ProblemDefaults.TypeFor(StatusCodes.Status400BadRequest),
            Instance = httpContext.Request.Path
        };
    }
}

using FluentValidation;
using FluentValidation.Results;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PersonalHub.Api.Identity;
using PersonalHub.Api.Observability;
using PersonalHub.Application.Exceptions;
using PersonalHub.Domain.Exceptions;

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
        var (status, title, detail) = exception switch
        {
            ValidationException => (StatusCodes.Status400BadRequest, "İstek doğrulaması başarısız oldu.", "Gönderilen alanları kontrol edin."),
            MissingUserIdentityException => (StatusCodes.Status401Unauthorized, "Kimlik doğrulaması gerekli.", "Oturum açıp tekrar deneyin."),
            PersonalHub.Modules.Exams.Application.ExamAccessDeniedException or ForbiddenAccessException => (StatusCodes.Status403Forbidden, "Bu işlem için yetkiniz yok.", "Bu kaynağa erişim izniniz bulunmuyor."),
            PersonalHub.Modules.Exams.Domain.DuplicateExamTopicException => (StatusCodes.Status409Conflict, "Kayıt zaten var.", "Aynı kayıt daha önce eklenmiş."),
            PersonalHub.BuildingBlocks.Domain.DomainRuleViolationException => (StatusCodes.Status400BadRequest, "İşleme izin verilmiyor.", "Kaydın mevcut durumu bu işleme izin vermiyor."),
            ConflictException or DbUpdateConcurrencyException => (StatusCodes.Status409Conflict, "Kayıt başka bir yerde değişti.", "Güncel hali alıp tekrar deneyin."),
            KeyNotFoundException => (StatusCodes.Status404NotFound, "Kayıt bulunamadı.", "İstenen kaynak bulunamadı."),
            ArgumentException => (StatusCodes.Status400BadRequest, "İstek geçersiz.", "Gönderilen değerleri kontrol edin."),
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
                }),
            _ => (StatusCodes.Status500InternalServerError, "Beklenmeyen bir hata oluştu.", "İşlem şu anda tamamlanamıyor.")
        };

        if (status >= StatusCodes.Status500InternalServerError)
            logger.LogError(exception, "İşlenmeyen API hatası türü {ExceptionType}. TraceId: {TraceId}", exception.GetType().Name, RequestTraceId.Get(httpContext));
        else
            logger.LogInformation("İstek {StatusCode} ile tamamlandı. Hata türü {ExceptionType}. TraceId: {TraceId}", status, exception.GetType().Name, RequestTraceId.Get(httpContext));

        httpContext.Response.StatusCode = status;

        ProblemDetails problem = exception is ValidationException validationException
            ? CreateValidationProblem(validationException, httpContext, title)
            : new ProblemDetails
            {
                Status = status,
                Title = title,
                Detail = detail,
                Type = $"https://tools.ietf.org/html/rfc9110#section-{status switch
                {
                    StatusCodes.Status400BadRequest => "15.5.1",
                    StatusCodes.Status401Unauthorized => "15.5.2",
                    StatusCodes.Status403Forbidden => "15.5.4",
                    StatusCodes.Status404NotFound => "15.5.5",
                    StatusCodes.Status409Conflict => "15.5.10",
                    StatusCodes.Status413PayloadTooLarge => "15.5.14",
                    StatusCodes.Status415UnsupportedMediaType => "15.5.16",
                    _ => "15.6.1"
                }}",
                Instance = httpContext.Request.Path
            };

        problem.Extensions["traceId"] = RequestTraceId.Get(httpContext);
        return await problemDetailsService.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = httpContext,
            ProblemDetails = problem,
            Exception = exception
        });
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
            Type = "https://tools.ietf.org/html/rfc9110#section-15.5.1",
            Instance = httpContext.Request.Path
        };
    }
}

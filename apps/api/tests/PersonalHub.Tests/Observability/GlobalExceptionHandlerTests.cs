using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using PersonalHub.Api.ErrorHandling;
using PersonalHub.Api.Identity;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Tests.Observability;

public sealed class GlobalExceptionHandlerTests
{
    [Fact]
    public async Task TryHandleAsyncLogsUnexpectedExceptionWithStackTrace()
    {
        var logger = new CapturingLogger();
        var handler = new GlobalExceptionHandler(new CapturingProblemDetailsService(), logger);
        var exception = new InvalidCastException("boom");

        await handler.TryHandleAsync(new DefaultHttpContext(), exception, CancellationToken.None);

        var entry = Assert.Single(logger.Entries);
        Assert.Equal(LogLevel.Error, entry.Level);
        Assert.Same(exception, entry.Exception);
    }

    [Fact]
    public async Task TryHandleAsyncPointsConflictProblemToConflictSection()
    {
        var problemDetailsService = new CapturingProblemDetailsService();
        var handler = new GlobalExceptionHandler(problemDetailsService, new CapturingLogger());

        await handler.TryHandleAsync(new DefaultHttpContext(), new ConflictException("conflict"), CancellationToken.None);

        var problem = problemDetailsService.Context!.ProblemDetails;
        Assert.Equal(StatusCodes.Status409Conflict, problem.Status);
        Assert.Equal("https://tools.ietf.org/html/rfc9110#section-15.5.10", problem.Type);
    }

    public static TheoryData<Exception, int> ExistingStatusMappings() => new()
    {
        { new FluentValidation.ValidationException("invalid"), StatusCodes.Status400BadRequest },
        { new ArgumentException("invalid"), StatusCodes.Status400BadRequest },
        { new MissingUserIdentityException(), StatusCodes.Status401Unauthorized },
        { new UnauthorizedAccessException(), StatusCodes.Status500InternalServerError },
        { new ForbiddenAccessException("forbidden"), StatusCodes.Status403Forbidden },
        { new KeyNotFoundException("missing"), StatusCodes.Status404NotFound },
        { new ConflictException("conflict"), StatusCodes.Status409Conflict },
        { new InvalidOperationException("broken invariant"), StatusCodes.Status500InternalServerError },
    };

    [Theory]
    [MemberData(nameof(ExistingStatusMappings))]
    public async Task TryHandleAsyncMapsKnownExceptionTypesToExpectedStatusCodes(Exception exception, int expectedStatus)
    {
        var problemDetailsService = new CapturingProblemDetailsService();
        var handler = new GlobalExceptionHandler(problemDetailsService, new CapturingLogger());

        await handler.TryHandleAsync(new DefaultHttpContext(), exception, CancellationToken.None);

        Assert.Equal(expectedStatus, problemDetailsService.Context!.ProblemDetails.Status);
    }

    [Theory]
    [InlineData(typeof(DomainRuleViolationException), StatusCodes.Status400BadRequest)]
    [InlineData(typeof(DuplicateEntityException), StatusCodes.Status409Conflict)]
    public async Task TryHandleAsyncMapsDomainExceptionsToClientErrors(Type exceptionType, int expectedStatus)
    {
        var problemDetailsService = new CapturingProblemDetailsService();
        var handler = new GlobalExceptionHandler(problemDetailsService, new CapturingLogger());
        var exception = (Exception)Activator.CreateInstance(exceptionType, "rule")!;

        await handler.TryHandleAsync(new DefaultHttpContext(), exception, CancellationToken.None);

        Assert.Equal(expectedStatus, problemDetailsService.Context!.ProblemDetails.Status);
    }

    private sealed class CapturingProblemDetailsService : IProblemDetailsService
    {
        public ProblemDetailsContext? Context { get; private set; }

        public ValueTask WriteAsync(ProblemDetailsContext context)
        {
            Context = context;
            return ValueTask.CompletedTask;
        }
    }

    private sealed class CapturingLogger : ILogger<GlobalExceptionHandler>
    {
        public List<(LogLevel Level, Exception? Exception)> Entries { get; } = [];

        public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;

        public bool IsEnabled(LogLevel logLevel) => true;

        public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception, Func<TState, Exception?, string> formatter) =>
            Entries.Add((logLevel, exception));
    }
}

using PersonalHub.Api;
using PersonalHub.Api.Configuration;
using PersonalHub.Api.ErrorHandling;
using PersonalHub.Api.Filters;
using PersonalHub.Api.HealthChecks;
using PersonalHub.Api.Identity;
using PersonalHub.Api.Middleware;
using PersonalHub.Api.Observability;
using PersonalHub.Infrastructure;
using PersonalHub.Modules.Auth.Api;
using PersonalHub.Modules.Auth.Infrastructure;
using PersonalHub.Modules.Books.Api.Endpoints;
using PersonalHub.Modules.Budget.Api.Endpoints;
using PersonalHub.Modules.Budget.Infrastructure;
using Scalar.AspNetCore;
using PersonalHub.Modules.Exams.Api;
using PersonalHub.Modules.Health.Api;
using PersonalHub.Modules.Islam.Api;
using PersonalHub.Modules.Languages.Api;
using PersonalHub.Modules.Tech.Api;
using PersonalHub.Modules.Users.Api;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 10 * 1024 * 1024;
});
// The built-in Windows Event Log provider can throw when the API runs under a
// non-interactive or unprivileged account, masking the original request error.
// Keep API diagnostics on stdout so global exception handling can return its
// Problem Details response reliably in both local and service environments.
builder.Logging.ClearProviders();
builder.Logging.AddConsole();
builder.Services.AddSingleton(TimeProvider.System);

builder.Services.AddPersonalHubDataProtection(builder.Configuration, builder.Environment);

builder.Services.AddBudgetModule(builder.Configuration);

builder.Services.AddControllers(options =>
    {
        options.Filters.AddService<FluentValidationFilter>();
        options.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true;
    })
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter(System.Text.Json.JsonNamingPolicy.CamelCase));
    })
    .AddLocalizedRequestBindingMessages()
    .AddRecurringPlansModule()
    .AddDailyTimelineModule()
    .AddGoalsModule()
    .AddSportsModule()
    .AddLanguagesModule()
    .AddExamsModule()
    .AddIslamModule()
    .AddHealthModule()
    .AddStudySessionsModule()
    .AddTechModule()
    .AddUsersModuleApi()
    .AddAuthModuleApi();
builder.Services.AddBooksModule();
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter(System.Text.Json.JsonNamingPolicy.CamelCase));
});
// Minimal API binding failures must flow through GlobalExceptionHandler instead of returning an empty 400.
builder.Services.Configure<Microsoft.AspNetCore.Routing.RouteHandlerOptions>(options => options.ThrowOnBadRequest = true);
builder.Services.AddPersonalHubRequestLocalization();
builder.Services.AddProblemDetails(options =>
{
    options.CustomizeProblemDetails = context =>
    {
        if (context.ProblemDetails.Status == StatusCodes.Status400BadRequest &&
            context.ProblemDetails.Title is null or "Bad Request")
        {
            var (title, detail) = ProblemMessages.ForStatus(StatusCodes.Status400BadRequest);
            context.ProblemDetails.Title = title;
            context.ProblemDetails.Detail ??= detail;
        }

        context.ProblemDetails.Extensions["traceId"] = RequestTraceId.Get(context.HttpContext);
    };
});
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddRequestTimeouts(options =>
{
    options.DefaultPolicy = new Microsoft.AspNetCore.Http.Timeouts.RequestTimeoutPolicy
    {
        Timeout = TimeSpan.FromSeconds(30),
        TimeoutStatusCode = StatusCodes.Status504GatewayTimeout
    };
});
builder.Services.AddOpenApi();
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentUser, HttpCurrentUser>();
builder.Services.AddScoped<PersonalHub.BuildingBlocks.Web.ICurrentUser>(services => services.GetRequiredService<ICurrentUser>());
// JWT access tokens + rotating refresh tokens + Google sign-in; see src/Modules/Auth and docs/guides/auth.md.
builder.Services.AddAuthModule();
builder.Services.AddAuthModuleInfrastructure(builder.Configuration, builder.Environment);
builder.Services
    .AddHealthChecks()
    .AddCheck<DatabaseReadinessHealthCheck>("database", tags: ["ready"]);

builder.Services.AddFrontendCors(builder.Configuration);

builder.Services.AddPersonalHubReverseProxy(builder.Configuration);
builder.Services.AddPersonalHubApplication();
builder.Services.AddPersonalHubInfrastructure(builder.Configuration);

var app = builder.Build();

// Must run first so every later middleware sees the client IP and original scheme.
app.UseForwardedHeaders();
// Culture is resolved before anything that can write a user-facing message (exception handler, validation).
app.UseRequestLocalization();
app.UseMiddleware<RequestTelemetryMiddleware>();
app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseMiddleware<SecurityHeadersMiddleware>();

if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
    app.UseHttpsRedirection();
}
app.UseRequestTimeouts();

// Schema migration and curriculum seeding are restricted to local development.
await app.UseDevelopmentDatabaseAsync();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi().AllowAnonymous();

    app.MapScalarApiReference(options =>
        options
            .WithTitle("PersonalHub API")
            .WithNonce()
            .DisableDefaultFonts()
    ).AllowAnonymous();
}

app.UseCors(FrontendCorsServiceCollectionExtensions.PolicyName);
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapHealthChecks("/health/live", new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions
{
    Predicate = _ => false
}).AllowAnonymous();
app.MapHealthChecks("/health/ready", new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions
{
    Predicate = check => check.Tags.Contains("ready")
}).AllowAnonymous();

app.MapControllers();
app.MapBooksEndpoints();
app.MapBudgetEndpoints();

app.Run();

public partial class Program;

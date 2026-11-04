using PersonalHub.Api;
using PersonalHub.Api.Configuration;
using PersonalHub.Api.ErrorHandling;
using PersonalHub.Api.Filters;
using PersonalHub.Api.HealthChecks;
using PersonalHub.Api.Identity;
using PersonalHub.Api.Middleware;
using PersonalHub.Api.Observability;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.Infrastructure;
using PersonalHub.Modules.Auth.Api;
using PersonalHub.Modules.Auth.Infrastructure;
using PersonalHub.Modules.Books.Api.Endpoints;
using PersonalHub.Modules.Budget.Api.Endpoints;
using PersonalHub.Modules.Budget.Infrastructure;
using PersonalHub.Modules.DailyTimeline.Api.Endpoints;
using PersonalHub.Modules.Exams.Api;
using PersonalHub.Modules.Exams.Api.Endpoints;
using PersonalHub.Modules.Goals.Api.Endpoints;
using PersonalHub.Modules.Health.Api;
using PersonalHub.Modules.Health.Api.Endpoints;
using PersonalHub.Modules.Islam.Api;
using PersonalHub.Modules.Islam.Api.Endpoints;
using PersonalHub.Modules.Islam.Api.Endpoints.PrayerTracking;
using PersonalHub.Modules.Islam.Api.Endpoints.QuranReading;
using PersonalHub.Modules.Languages.Api;
using PersonalHub.Modules.Languages.Api.Endpoints;
using PersonalHub.Modules.Sports.Api.Endpoints;
using PersonalHub.Modules.StudySessions.Api.Endpoints;
using PersonalHub.Modules.RecurringPlans.Api.Endpoints;
using PersonalHub.Modules.Tech.Api.Endpoints;
using PersonalHub.Modules.Users.Api;
using PersonalHub.Modules.Users.Api.Endpoints;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 10 * 1024 * 1024;
});

builder.Logging.ClearProviders();
builder.Logging.AddConsole();

builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddPersonalHubDataProtection(builder.Configuration, builder.Environment);
builder.Services.AddBudgetModule(builder.Configuration);

builder.Services
    .AddControllers(options =>
    {
        options.Filters.AddService<FluentValidationFilter>();
        options.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true;
    })
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(
            new System.Text.Json.Serialization.JsonStringEnumConverter(
                System.Text.Json.JsonNamingPolicy.CamelCase));
    })
    .AddLocalizedRequestBindingMessages()
    .AddIslamModule()
    .AddStudySessionsModule()
    .AddTechModule()
    .AddUsersModuleApi();

builder.Services.AddDailyTimelineModule();
builder.Services.AddRecurringPlansModule();
builder.Services.AddBooksModule();
builder.Services.AddExamsModule();
builder.Services.AddGoalsModule();
builder.Services.AddHealthModule();
builder.Services.AddLanguagesModule();
builder.Services.AddSportsModule();
builder.Services.AddUsersModuleApi();
builder.Services.AddStudySessionsModule();
builder.Services.AddTechModule();
builder.Services.AddIslamModule();

builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.Converters.Add(
        new System.Text.Json.Serialization.JsonStringEnumConverter(
            System.Text.Json.JsonNamingPolicy.CamelCase));
});

builder.Services.Configure<Microsoft.AspNetCore.Routing.RouteHandlerOptions>(options =>
{
    options.ThrowOnBadRequest = true;
});

builder.Services.AddPersonalHubRequestLocalization();
builder.Services.AddProblemDetails(options =>
{
    options.CustomizeProblemDetails = context =>
    {
        if (context.ProblemDetails.Status == StatusCodes.Status400BadRequest
            && context.ProblemDetails.Title is null or "Bad Request")
        {
            var (title, detail) = ProblemMessages.ForStatus(StatusCodes.Status400BadRequest);
            context.ProblemDetails.Title = title;
            context.ProblemDetails.Detail ??= detail;
        }

        context.ProblemDetails.Extensions["traceId"] =
            RequestTraceId.Get(context.HttpContext);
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
builder.Services.AddScoped<FluentValidationRunner>();
builder.Services.AddScoped<FluentValidationFilter>();
builder.Services.AddScoped<ICurrentUser, HttpCurrentUser>();
builder.Services.AddScoped<PersonalHub.BuildingBlocks.Web.ICurrentUser>(
    services => services.GetRequiredService<ICurrentUser>());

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

app.UseForwardedHeaders();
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
await app.UseDevelopmentDatabaseAsync();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi().AllowAnonymous();

    app.MapScalarApiReference(options =>
        options
            .WithTitle("PersonalHub API")
            .WithNonce()
            .DisableDefaultFonts())
        .AllowAnonymous();
}

app.UseCors(FrontendCorsServiceCollectionExtensions.PolicyName);
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapHealthChecks(
    "/health/live",
    new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions
    {
        Predicate = _ => false
    })
    .AllowAnonymous();

app.MapHealthChecks(
    "/health/ready",
    new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions
    {
        Predicate = check => check.Tags.Contains("ready")
    })
    .AllowAnonymous();

app.MapControllers();
app.MapAuthEndpoints();
app.MapRecurringPlansEndpoints();
app.MapBooksEndpoints();
app.MapBudgetEndpoints();
app.MapExamsEndpoints();
app.MapGoalsEndpoints();
app.MapHealthEndpoints();
app.MapLanguagesEndpoints();
app.MapIslamEndpoints();
app.MapPrayerTrackingEndpoints();
app.MapQuranReadingEndpoints();
app.MapSportsEndpoints();
app.MapStudySessionsEndpoints();
app.MapUsersEndpoints();
app.MapTechEndpoints();
app.MapDailyTimelineEndpoints();

app.Run();

public partial class Program;

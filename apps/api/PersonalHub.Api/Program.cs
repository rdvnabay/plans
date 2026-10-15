using PersonalHub.Api;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Infrastructure;
using PersonalHub.Api.Identity;
using PersonalHub.Api.Configuration;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Infrastructure;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;
using System.Threading.RateLimiting;
using PersonalHub.Api.Observability;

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

var dataProtection = builder.Services
    .AddDataProtection()
    .SetApplicationName("PersonalHub");
if (!builder.Environment.IsDevelopment())
{
    var keysPath = builder.Configuration["DataProtection:KeysPath"];
    if (string.IsNullOrWhiteSpace(keysPath))
        throw new InvalidOperationException("DataProtection:KeysPath must be configured outside Development.");

    dataProtection.PersistKeysToFileSystem(new DirectoryInfo(keysPath));
}

builder.Services.AddControllers(options =>
    {
        options.Filters.AddService<FluentValidationFilter>();
        options.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true;
    })
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter(System.Text.Json.JsonNamingPolicy.CamelCase));
    });
builder.Services.Configure<ApiBehaviorOptions>(options =>
{
    options.InvalidModelStateResponseFactory = context =>
    {
        var problemDetailsFactory = context.HttpContext.RequestServices
            .GetRequiredService<ProblemDetailsFactory>();
        var problem = problemDetailsFactory.CreateValidationProblemDetails(
            context.HttpContext,
            context.ModelState,
            StatusCodes.Status400BadRequest);
        problem.Title = "İstek doğrulaması başarısız oldu.";
        problem.Extensions["traceId"] = RequestTraceId.Get(context.HttpContext);

        return new BadRequestObjectResult(problem)
        {
            ContentTypes = { "application/problem+json" }
        };
    };
});
builder.Services.AddProblemDetails();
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
builder.Services
    .AddIdentityApiEndpoints<PersonalHubUser>(options =>
    {
        options.User.RequireUniqueEmail = true;
        options.Password.RequiredLength = 12;
        options.Password.RequireDigit = true;
        options.Password.RequireLowercase = true;
        options.Password.RequireUppercase = true;
        options.Password.RequireNonAlphanumeric = true;
        options.Lockout.MaxFailedAccessAttempts = 5;
        options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
    })
    .AddRoles<IdentityRole<Guid>>()
    .AddEntityFrameworkStores<PersonalHubDbContext>();
var authenticationBuilder = builder.Services.AddAuthentication();
if (builder.Environment.IsDevelopment())
{
    authenticationBuilder.AddScheme<Microsoft.AspNetCore.Authentication.AuthenticationSchemeOptions, DevelopmentGuestAuthenticationHandler>(
        DevelopmentGuestAuthenticationHandler.SchemeName,
        _ => { });
}
builder.Services.AddAuthorization(options =>
{
    var fallbackPolicy = new AuthorizationPolicyBuilder(IdentityConstants.BearerScheme);
    if (builder.Environment.IsDevelopment())
        fallbackPolicy.AddAuthenticationSchemes(DevelopmentGuestAuthenticationHandler.SchemeName);
    options.FallbackPolicy = fallbackPolicy.RequireAuthenticatedUser().Build();
});
builder.Services.AddRateLimiter(options =>
{
    options.AddPolicy("auth", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 20,
                Window = TimeSpan.FromMinutes(10),
                QueueLimit = 0,
                AutoReplenishment = true
            }));
});
builder.Services
    .AddHealthChecks()
    .AddCheck<DatabaseReadinessHealthCheck>("database", tags: ["ready"]);

builder.Services.AddOptions<FrontendCorsOptions>()
    .Bind(builder.Configuration.GetSection(FrontendCorsOptions.SectionName))
    .Validate(FrontendCorsOptions.AreOriginsValid, "Cors:AllowedOrigins must contain only absolute HTTP or HTTPS origins.")
    .ValidateOnStart();
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        if (allowedOrigins.Length > 0)
        {
            policy.WithOrigins(allowedOrigins)
                  .WithMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                  .WithHeaders("Content-Type", "Authorization", DevelopmentGuestAuthenticationHandler.HeaderName)
                  .WithExposedHeaders("X-Trace-Id");
        }
    });
});

builder.Services.AddPersonalHubApplication();
builder.Services.AddPersonalHubInfrastructure(builder.Configuration);

var app = builder.Build();

app.UseMiddleware<RequestTelemetryMiddleware>();
app.UseExceptionHandler();
app.UseStatusCodePages();
app.Use(async (context, next) =>
{
    context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    context.Response.Headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
    context.Response.Headers["X-Frame-Options"] = "DENY";
    context.Response.Headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'";
    context.Response.Headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";
    await next();
});

if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
    app.UseHttpsRedirection();
}
app.UseRequestTimeouts();

// Schema migration and curriculum seeding are restricted to local development.
if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    var dbContext = scope.ServiceProvider.GetRequiredService<PersonalHubDbContext>();
    if (await dbContext.Database.CanConnectAsync())
    {
        await dbContext.Database.MigrateAsync();
        await DevelopmentDataSeeder.SeedCurriculumAsync(dbContext);
    }
    else
    {
        Console.WriteLine("SQL Server is unavailable; development migrations and curriculum seeding were skipped.");
    }
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("Frontend");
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

app.MapGroup("/api/v1/auth")
    .MapIdentityApi<PersonalHubUser>()
    .RequireRateLimiting("auth")
    .AllowAnonymous();

app.MapGet("/api/v1/auth/options", (IHostEnvironment environment) => Results.Ok(new
{
    guestEnabled = environment.IsDevelopment()
})).AllowAnonymous();

app.MapControllers();

app.Run();

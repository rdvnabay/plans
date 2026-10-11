using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Interfaces;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Infrastructure.Repositories;
using PersonalHub.Infrastructure.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter(System.Text.Json.JsonNamingPolicy.CamelCase));
    });
builder.Services.AddOpenApi();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Real Database: Microsoft SQL Server via Entity Framework Core
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? "Server=localhost;Database=PersonalHubDb;Trusted_Connection=True;TrustServerCertificate=True;";

builder.Services.AddDbContext<PersonalHubDbContext>(options =>
{
    options.UseSqlServer(connectionString);
});

// Clean Architecture Dependency Injection (SOLID - DIP) with SQL Repositories
builder.Services.AddScoped<IStudySessionRepository, SqlStudySessionRepository>();
builder.Services.AddScoped<IExamRepository, SqlExamRepository>();
builder.Services.AddScoped<IExamService, ExamService>();

builder.Services.AddScoped<IBookRepository, SqlBookRepository>();
builder.Services.AddScoped<IBookService, BookService>();

builder.Services.AddScoped<ILanguageRepository, SqlLanguageRepository>();
builder.Services.AddScoped<ILanguageService, LanguageService>();

builder.Services.AddScoped<ISportRepository, SqlSportRepository>();
builder.Services.AddScoped<ISportService, SportService>();

builder.Services.AddScoped<IIslamRepository, SqlIslamRepository>();
builder.Services.AddScoped<IIslamService, IslamService>();

builder.Services.AddScoped<ITechRepository, SqlTechRepository>();
builder.Services.AddScoped<ITechService, TechService>();

builder.Services.AddScoped<IDashboardService, DashboardService>();

// Goals & Export
builder.Services.AddScoped<IGoalRepository, SqlGoalRepository>();
builder.Services.AddScoped<IGoalService, GoalService>();
builder.Services.AddScoped<IExportService, ExportService>();

var app = builder.Build();

// Otomatik veritabanı tablolarını oluştur ve tohum verileri yükle
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<PersonalHubDbContext>();
    await DbInitializer.InitializeAsync(dbContext);
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("AllowAll");

app.MapGet("/health", () => Results.Ok(new
{
    status = "ok",
    database = "Microsoft SQL Server 2025 (PersonalHubDb)",
    platform = ".NET 10 (Clean Architecture)",
    timestamp = DateTime.UtcNow
}));

app.MapControllers();

app.Run();

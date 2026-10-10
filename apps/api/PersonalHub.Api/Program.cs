using PersonalHub.Application.Interfaces;
using PersonalHub.Infrastructure.Repositories;
using PersonalHub.Infrastructure.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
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

// Clean Architecture Dependency Injection (SOLID - DIP)
builder.Services.AddSingleton<IStudySessionRepository, InMemoryStudySessionRepository>();
builder.Services.AddSingleton<IExamRepository, InMemoryExamRepository>();
builder.Services.AddScoped<IExamService, ExamService>();

builder.Services.AddSingleton<IBookRepository, InMemoryBookRepository>();
builder.Services.AddScoped<IBookService, BookService>();

builder.Services.AddSingleton<ILanguageRepository, InMemoryLanguageRepository>();
builder.Services.AddScoped<ILanguageService, LanguageService>();

builder.Services.AddSingleton<ISportRepository, InMemorySportRepository>();
builder.Services.AddScoped<ISportService, SportService>();

builder.Services.AddSingleton<IIslamRepository, InMemoryIslamRepository>();
builder.Services.AddScoped<IIslamService, IslamService>();

builder.Services.AddSingleton<ITechRepository, InMemoryTechRepository>();
builder.Services.AddScoped<ITechService, TechService>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("AllowAll");

app.MapGet("/health", () => Results.Ok(new
{
    status = "ok",
    platform = ".NET 10 (Clean Architecture)",
    timestamp = DateTime.UtcNow
}));

app.MapControllers();

app.Run();

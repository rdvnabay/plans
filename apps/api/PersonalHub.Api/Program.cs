using PersonalHub.Api;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Infrastructure;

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

builder.Services.AddPersonalHubApplication();
builder.Services.AddPersonalHubInfrastructure(builder.Configuration);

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

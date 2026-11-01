using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Infrastructure.Data.Interceptors;
using PersonalHub.Infrastructure.RecurringPlans;
using PersonalHub.Infrastructure.Repositories.RecurringPlans;
using PersonalHub.Infrastructure.Repositories.Users;
using PersonalHub.Modules.RecurringPlans.Application.Abstractions;
using PersonalHub.Modules.Users.Application.Abstractions;
using PersonalHub.Modules.Users.Contracts;

namespace PersonalHub.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddPersonalHubInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString(PersonalHubDbContext.ConnectionStringName)
            ?? throw new InvalidOperationException($"Connection string '{PersonalHubDbContext.ConnectionStringName}' is not configured.");

        services.AddDbContext<PersonalHubDbContext>(options => options
            .UseSqlServer(connectionString)
            .AddInterceptors(new UniqueConstraintViolationInterceptor()));
        services.AddScoped<IUnitOfWork, EfUnitOfWork>();
        services.AddScoped<ITransactionRunner, EfTransactionRunner>();
        services.AddScoped<IUserTimeZoneProvider, SqlUserTimeZoneProvider>();
        services.AddScoped<IUserPreferencesRepository, SqlUserPreferencesRepository>();

        services.AddScoped<IRecurringPlanRepository, SqlRecurringPlanRepository>();
        services.AddScoped<IRecurringPlanClock, RecurringPlanClockAdapter>();

        return services;
    }
}

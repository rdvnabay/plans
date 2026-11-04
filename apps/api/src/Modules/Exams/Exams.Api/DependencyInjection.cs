using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Exams.Api.Endpoints.CreateMockExam;
using PersonalHub.Modules.Exams.Application;

namespace PersonalHub.Modules.Exams.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddExamsModuleApi(this IServiceCollection services)
    {
        services.AddExamsApplication();
        services.AddValidatorsFromAssemblyContaining<CreateMockExamRequestValidator>();

        return services;
    }
}
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Exams.Api.Contracts;
using PersonalHub.Modules.Exams.Application;

namespace PersonalHub.Modules.Exams.Api;

public static class DependencyInjection
{
    public static IMvcBuilder AddExamsModuleApi(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddApplicationPart(typeof(ExamsController).Assembly);
        mvcBuilder.Services.AddExamsApplication();
        mvcBuilder.Services.AddValidatorsFromAssemblyContaining<CreateMockExamRequestValidator>();
        return mvcBuilder;
    }
}

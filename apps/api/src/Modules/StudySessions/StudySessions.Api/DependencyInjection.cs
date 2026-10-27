using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.StudySessions.Api.Contracts;
using PersonalHub.Modules.StudySessions.Application;

namespace PersonalHub.Modules.StudySessions.Api;

public static class DependencyInjection
{
    public static IMvcBuilder AddStudySessionsModuleApi(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddApplicationPart(typeof(SessionsController).Assembly);
        mvcBuilder.Services.AddStudySessionsApplication();
        mvcBuilder.Services.AddValidatorsFromAssemblyContaining<CreateStudySessionRequestValidator>();
        return mvcBuilder;
    }
}

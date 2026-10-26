using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Islam.Application;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Api;

public static class DependencyInjection
{
    public static IMvcBuilder AddIslamModuleApi(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddApplicationPart(typeof(IslamController).Assembly);
        mvcBuilder.Services.AddIslamApplication();
        mvcBuilder.Services.AddValidatorsFromAssemblyContaining<CreateIslamNoteRequestValidator>();
        return mvcBuilder;
    }
}

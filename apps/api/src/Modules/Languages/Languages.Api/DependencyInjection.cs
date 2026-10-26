using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Languages.Api.Contracts;
using PersonalHub.Modules.Languages.Application;

namespace PersonalHub.Modules.Languages.Api;

public static class DependencyInjection
{
    public static IMvcBuilder AddLanguagesModuleApi(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddApplicationPart(typeof(LanguagesController).Assembly);
        mvcBuilder.Services.AddLanguagesApplication();
        mvcBuilder.Services.AddValidatorsFromAssemblyContaining<CreateLanguageProfileRequestValidator>();
        return mvcBuilder;
    }
}

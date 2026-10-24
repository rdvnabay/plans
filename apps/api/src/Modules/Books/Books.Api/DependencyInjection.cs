using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Books.Api.Contracts;
using PersonalHub.Modules.Books.Application;

namespace PersonalHub.Modules.Books.Api;

public static class DependencyInjection
{
    public static IMvcBuilder AddBooksModuleApi(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddApplicationPart(typeof(BooksController).Assembly);
        mvcBuilder.Services.AddBooksApplication();
        mvcBuilder.Services.AddValidatorsFromAssemblyContaining<CreateBookRequestValidator>();
        return mvcBuilder;
    }
}

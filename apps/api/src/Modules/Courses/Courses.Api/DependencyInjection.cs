using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Web;

namespace PersonalHub.Modules.Courses.Api;

public static class DependencyInjection
{
    public static IServiceCollection AddCoursesModuleApi(this IServiceCollection services)
    {
        services.AddEndpoints(typeof(DependencyInjection).Assembly);
        return services;
    }
}

namespace PersonalHub.Modules.Users.Api;

public static class UsersEndpoints
{
    public static IEndpointRouteBuilder MapUsersEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapEndpoints(typeof(UsersEndpoints).Assembly);
        return endpoints;
    }
}

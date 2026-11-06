namespace PersonalHub.Modules.RecurringPlans.Api;

public static class RecurringPlansEndpoints
{
    private const string BaseRoute = "/api/v1/recurring-plans";

    public static IEndpointRouteBuilder MapRecurringPlansEndpoints(
        this IEndpointRouteBuilder endpoints)
    {
        var recurringPlans = endpoints
            .MapGroup(BaseRoute)
            .WithTags("Recurring Plans")
            .AddEndpointFilter<RequestValidationEndpointFilter>();

        recurringPlans.MapEndpoints(typeof(RecurringPlansEndpoints).Assembly);

        return endpoints;
    }
}

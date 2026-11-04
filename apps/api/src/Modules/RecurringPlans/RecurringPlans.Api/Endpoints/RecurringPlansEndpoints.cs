using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.Modules.RecurringPlans.Api.Endpoints.CreateRecurringPlan;
using PersonalHub.Modules.RecurringPlans.Api.Endpoints.DeleteRecurringPlan;
using PersonalHub.Modules.RecurringPlans.Api.Endpoints.GetRecurringPlan;
using PersonalHub.Modules.RecurringPlans.Api.Endpoints.GetRecurringPlans;
using PersonalHub.Modules.RecurringPlans.Api.Endpoints.UpdateRecurringPlan;

namespace PersonalHub.Modules.RecurringPlans.Api.Endpoints;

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

        recurringPlans.MapGet("", GetRecurringPlansEndpoint.HandleAsync);
        recurringPlans.MapGet("/{id:guid}", GetRecurringPlanEndpoint.HandleAsync);
        recurringPlans.MapPost("", CreateRecurringPlanEndpoint.HandleAsync);
        recurringPlans.MapPut("/{id:guid}", UpdateRecurringPlanEndpoint.HandleAsync);
        recurringPlans.MapDelete("/{id:guid}", DeleteRecurringPlanEndpoint.HandleAsync);

        return endpoints;
    }
}

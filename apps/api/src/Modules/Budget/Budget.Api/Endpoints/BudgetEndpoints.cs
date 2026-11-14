using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.BuildingBlocks.Web;

namespace PersonalHub.Modules.Budget.Api.Endpoints;

public static class BudgetEndpoints
{
    public const string GetEntriesRouteName = "GetBudgetEntries";

    public static IEndpointRouteBuilder MapBudgetEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints.MapGroup("/api/v1/budget/entries")
            .WithTags("Budget");
        group.AddEndpointFilter<RequestValidationEndpointFilter>();
        group.MapEndpoints(typeof(BudgetEndpoints).Assembly);

        return endpoints;
    }
}

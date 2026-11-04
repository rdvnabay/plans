using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.Modules.Budget.Api.Endpoints.CreateBudgetEntry;
using PersonalHub.Modules.Budget.Api.Endpoints.DeleteBudgetEntry;
using PersonalHub.Modules.Budget.Api.Endpoints.GetBudgetEntries;
using PersonalHub.Modules.Budget.Api.Endpoints.UpdateBudgetEntry;

namespace PersonalHub.Modules.Budget.Api.Endpoints;

public static class BudgetEndpoints
{
    public const string GetEntriesRouteName = "GetBudgetEntries";

    public static IEndpointRouteBuilder MapBudgetEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints.MapGroup("/api/v1/budget/entries")
            .AddEndpointFilter<RequestValidationEndpointFilter>();

        group.MapGet("", GetBudgetEntriesEndpoint.HandleAsync)
            .WithName(GetEntriesRouteName);
        group.MapPost("", CreateBudgetEntryEndpoint.HandleAsync);
        group.MapPut("/{id:guid}", UpdateBudgetEntryEndpoint.HandleAsync);
        group.MapDelete("/{id:guid}", DeleteBudgetEntryEndpoint.HandleAsync);

        return endpoints;
    }
}

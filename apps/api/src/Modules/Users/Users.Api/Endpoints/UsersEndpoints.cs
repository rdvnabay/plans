using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.Modules.Users.Api.Endpoints.GetExamPreparationPreferences;
using PersonalHub.Modules.Users.Api.Endpoints.GetModulePreferences;
using PersonalHub.Modules.Users.Api.Endpoints.GetUserPreferences;
using PersonalHub.Modules.Users.Api.Endpoints.UpdateExamPreparationPreferences;
using PersonalHub.Modules.Users.Api.Endpoints.UpdateModulePreferences;
using PersonalHub.Modules.Users.Api.Endpoints.UpdateUserTimeZone;

namespace PersonalHub.Modules.Users.Api.Endpoints;

public static class UsersEndpoints
{
    public static IEndpointRouteBuilder MapUsersEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var userModules = endpoints
            .MapGroup("/api/v1/user-modules")
            .WithTags("User Modules")
            .AddEndpointFilter<RequestValidationEndpointFilter>();

        userModules.MapGet("", GetModulePreferencesEndpoint.HandleAsync);
        userModules.MapPut("", UpdateModulePreferencesEndpoint.HandleAsync);

        var userPreferences = endpoints
            .MapGroup("/api/v1/user-preferences")
            .WithTags("User Preferences")
            .AddEndpointFilter<RequestValidationEndpointFilter>();

        userPreferences.MapGet("", GetUserPreferencesEndpoint.HandleAsync);
        userPreferences.MapGet(
            "/exam-preparation",
            GetExamPreparationPreferencesEndpoint.HandleAsync);
        userPreferences.MapPut(
            "/exam-preparation",
            UpdateExamPreparationPreferencesEndpoint.HandleAsync);
        userPreferences.MapPut(
            "/time-zone",
            UpdateUserTimeZoneEndpoint.HandleAsync);

        return endpoints;
    }
}

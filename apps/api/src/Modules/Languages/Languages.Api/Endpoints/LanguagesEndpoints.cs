using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.Modules.Languages.Api.Endpoints.CreateLanguageProfile;
using PersonalHub.Modules.Languages.Api.Endpoints.CreateVocabularyCard;
using PersonalHub.Modules.Languages.Api.Endpoints.DeleteLanguageProfile;
using PersonalHub.Modules.Languages.Api.Endpoints.DeleteVocabularyCard;
using PersonalHub.Modules.Languages.Api.Endpoints.GetLanguageProfiles;
using PersonalHub.Modules.Languages.Api.Endpoints.GetVocabularyCards;
using PersonalHub.Modules.Languages.Api.Endpoints.RecordLanguageSession;
using PersonalHub.Modules.Languages.Api.Endpoints.ReviewVocabularyCard;
using PersonalHub.Modules.Languages.Api.Endpoints.UpdateLanguageProfile;
using PersonalHub.Modules.Languages.Api.Endpoints.UpdateVocabularyCard;

namespace PersonalHub.Modules.Languages.Api.Endpoints;

public static class LanguagesEndpoints
{
    private const string BaseRoute = "/api/v1/languages";
    public static IEndpointRouteBuilder MapLanguagesEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var languages = endpoints.MapGroup(BaseRoute);
        languages.AddEndpointFilter<RequestValidationEndpointFilter>();
        languages.MapPost("/profiles", CreateLanguageProfileEndpoint.HandleAsync);
        languages.MapGet("/profiles", GetLanguageProfilesEndpoint.HandleAsync).WithName("GetLanguageProfiles");
        languages.MapPut("/profiles/{code}", UpdateLanguageProfileEndpoint.HandleAsync);
        languages.MapDelete("/profiles/{code}", DeleteLanguageProfileEndpoint.HandleAsync);
        languages.MapGet("/{code}/cards", GetVocabularyCardsEndpoint.HandleAsync).WithName("GetVocabularyCards");
        languages.MapPost("/cards", CreateVocabularyCardEndpoint.HandleAsync);
        languages.MapPut("/cards/{id:guid}", UpdateVocabularyCardEndpoint.HandleAsync);
        languages.MapDelete("/cards/{id:guid}", DeleteVocabularyCardEndpoint.HandleAsync);
        languages.MapPost("/cards/{id:guid}/review", ReviewVocabularyCardEndpoint.HandleAsync);
        languages.MapPost("/{code}/sessions", RecordLanguageSessionEndpoint.HandleAsync);
        return endpoints;
    }
}
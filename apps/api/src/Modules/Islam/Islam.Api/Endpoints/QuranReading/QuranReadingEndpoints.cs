using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;
using PersonalHub.BuildingBlocks.Validation;
using PersonalHub.Modules.Islam.Api.Endpoints.QuranReading.DeleteQuranReadingProgress;
using PersonalHub.Modules.Islam.Api.Endpoints.QuranReading.GetQuranReading;
using PersonalHub.Modules.Islam.Api.Endpoints.QuranReading.GetQuranReadingProgress;
using PersonalHub.Modules.Islam.Api.Endpoints.QuranReading.GetQuranReadingStart;
using PersonalHub.Modules.Islam.Api.Endpoints.QuranReading.RecordQuranReadingProgress;

namespace PersonalHub.Modules.Islam.Api.Endpoints.QuranReading;

public static class QuranReadingEndpoints
{
    public static IEndpointRouteBuilder MapQuranReadingEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var group = endpoints
            .MapGroup("/api/v1/islam/quran-reading")
            .WithTags("Islam - Quran Reading")
            .AddEndpointFilter<RequestValidationEndpointFilter>();

        group.MapGet("/progress", GetQuranReadingProgressEndpoint.HandleAsync);
        group.MapGet("/start", GetQuranReadingStartEndpoint.HandleAsync);
        group.MapGet("", GetQuranReadingEndpoint.HandleAsync);
        group.MapPut("", RecordQuranReadingProgressEndpoint.HandleAsync);
        group.MapDelete("/{readingId:guid}", DeleteQuranReadingProgressEndpoint.HandleAsync);

        return endpoints;
    }
}

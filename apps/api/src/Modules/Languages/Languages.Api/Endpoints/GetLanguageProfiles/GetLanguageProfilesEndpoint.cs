using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Languages.Application.Queries.GetProfiles;
namespace PersonalHub.Modules.Languages.Api.Endpoints.GetLanguageProfiles;
internal static class GetLanguageProfilesEndpoint
{
 internal static async Task<IResult> HandleAsync([FromServices] GetLanguageProfilesQueryHandler handler, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
 {
  var profiles = await handler.HandleAsync(new GetLanguageProfilesQuery(currentUser.Id), cancellationToken);
  return Results.Ok(new { data = profiles });
 }
}
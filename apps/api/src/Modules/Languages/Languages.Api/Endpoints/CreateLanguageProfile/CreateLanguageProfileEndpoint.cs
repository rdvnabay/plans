using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Languages.Application.Commands.CreateProfile;
namespace PersonalHub.Modules.Languages.Api.Endpoints.CreateLanguageProfile;
internal static class CreateLanguageProfileEndpoint
{
 internal static async Task<IResult> HandleAsync([FromBody] CreateLanguageProfileRequest request, [FromServices] CreateLanguageProfileCommandHandler handler, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
 {
  var profile = await handler.HandleAsync(new CreateLanguageProfileCommand(currentUser.Id, request.LanguageCode, request.LanguageName, request.CurrentLevel, request.Flag), cancellationToken);
  return Results.CreatedAtRoute("GetLanguageProfiles", routeValues: null, new { data = profile });
 }
}
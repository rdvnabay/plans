using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Languages.Application.Commands.UpdateProfile;
namespace PersonalHub.Modules.Languages.Api.Endpoints.UpdateLanguageProfile;
internal static class UpdateLanguageProfileEndpoint
{
 internal static async Task<IResult> HandleAsync(string code, [FromBody] UpdateLanguageProfileRequest request, [FromServices] UpdateLanguageProfileCommandHandler handler, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
 {
  var updated = await handler.HandleAsync(new UpdateLanguageProfileCommand(currentUser.Id, code, request.CurrentLevel), cancellationToken);
  return Results.Ok(new { data = updated });
 }
}
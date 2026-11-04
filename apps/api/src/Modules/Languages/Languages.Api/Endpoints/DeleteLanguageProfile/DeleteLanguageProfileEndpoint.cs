using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Languages.Application.Commands.DeleteProfile;
namespace PersonalHub.Modules.Languages.Api.Endpoints.DeleteLanguageProfile;
internal static class DeleteLanguageProfileEndpoint
{
 internal static async Task<IResult> HandleAsync(string code, [FromServices] DeleteLanguageProfileCommandHandler handler, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
 {
  await handler.HandleAsync(new DeleteLanguageProfileCommand(currentUser.Id, code), cancellationToken);
  return Results.NoContent();
 }
}
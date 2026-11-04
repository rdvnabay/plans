using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Languages.Application.Commands.DeleteCard;
namespace PersonalHub.Modules.Languages.Api.Endpoints.DeleteVocabularyCard;
internal static class DeleteVocabularyCardEndpoint
{
 internal static async Task<IResult> HandleAsync(Guid id, [FromServices] DeleteVocabularyCardCommandHandler handler, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
 {
  await handler.HandleAsync(new DeleteVocabularyCardCommand(currentUser.Id, id), cancellationToken);
  return Results.NoContent();
 }
}
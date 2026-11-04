using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Languages.Application.Commands.ReviewCard;
namespace PersonalHub.Modules.Languages.Api.Endpoints.ReviewVocabularyCard;
internal static class ReviewVocabularyCardEndpoint
{
 internal static async Task<IResult> HandleAsync(Guid id, [FromBody] ReviewCardRequest request, [FromServices] ReviewVocabularyCardCommandHandler handler, [FromServices] ICurrentUser currentUser, CancellationToken cancellationToken)
 {
  var updated = await handler.HandleAsync(new ReviewVocabularyCardCommand(currentUser.Id, id, request.Result), cancellationToken);
  return Results.Ok(new { data = updated });
 }
}
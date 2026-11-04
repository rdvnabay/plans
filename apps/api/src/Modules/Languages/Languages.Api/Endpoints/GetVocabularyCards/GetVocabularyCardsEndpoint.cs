using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Languages.Application.Queries.GetCards;
namespace PersonalHub.Modules.Languages.Api.Endpoints.GetVocabularyCards;
internal static class GetVocabularyCardsEndpoint
{
 internal static async Task<IResult> HandleAsync(string code, [FromServices] GetVocabularyCardsQueryHandler handler, [FromServices] ICurrentUser currentUser, [FromQuery] bool dueOnly = false, CancellationToken cancellationToken = default)
 {
  var cards = await handler.HandleAsync(new GetVocabularyCardsQuery(currentUser.Id, code, dueOnly), cancellationToken);
  return Results.Ok(new { data = cards });
 }
}
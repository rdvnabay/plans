using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Modules.Languages.Application.Queries.GetCards;

public sealed record GetVocabularyCardsQuery(
    string UserId,
    string LanguageCode,
    bool DueOnly = false) : IQuery<IReadOnlyList<VocabularyCardDto>>;

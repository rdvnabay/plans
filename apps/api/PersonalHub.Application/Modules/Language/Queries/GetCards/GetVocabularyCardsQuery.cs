namespace PersonalHub.Application.Modules.Language.Queries.GetCards;

public sealed record GetVocabularyCardsQuery(string UserId, string LanguageCode, bool DueOnly = false);

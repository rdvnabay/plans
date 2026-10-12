namespace PersonalHub.Application.Modules.Language.GetCards;

public sealed record GetVocabularyCardsQuery(string UserId, string LanguageCode, bool DueOnly = false);

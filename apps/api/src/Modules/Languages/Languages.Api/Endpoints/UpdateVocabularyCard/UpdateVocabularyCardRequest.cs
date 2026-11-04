namespace PersonalHub.Modules.Languages.Api.Endpoints.UpdateVocabularyCard;
public sealed record UpdateVocabularyCardRequest(string Word, string Meaning, string? ExampleSentence, string? Phonetic);
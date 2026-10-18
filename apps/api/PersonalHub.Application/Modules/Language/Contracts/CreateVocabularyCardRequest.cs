namespace PersonalHub.Application.Modules.Language.Contracts;

public sealed record CreateVocabularyCardRequest(
    string LanguageCode,
    string Word,
    string Meaning,
    string? ExampleSentence,
    string? Phonetic);

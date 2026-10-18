namespace PersonalHub.Application.Modules.Language.Contracts;

public sealed record UpdateVocabularyCardRequest(
    string Word,
    string Meaning,
    string? ExampleSentence,
    string? Phonetic);

namespace PersonalHub.Modules.Languages.Api.Contracts;

public sealed record UpdateVocabularyCardRequest(
    string Word,
    string Meaning,
    string? ExampleSentence,
    string? Phonetic);

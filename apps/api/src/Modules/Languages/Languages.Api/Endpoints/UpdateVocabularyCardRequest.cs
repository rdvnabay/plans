namespace PersonalHub.Modules.Languages.Api.Endpoints;

public sealed record UpdateVocabularyCardRequest(
    string Word,
    string Meaning,
    string? ExampleSentence,
    string? Phonetic);

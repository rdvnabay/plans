namespace PersonalHub.Modules.Languages.Application.Commands.UpdateCard;

public sealed record UpdateVocabularyCardCommand(
    string UserId,
    Guid CardId,
    string Word,
    string Meaning,
    string? ExampleSentence,
    string? Phonetic);

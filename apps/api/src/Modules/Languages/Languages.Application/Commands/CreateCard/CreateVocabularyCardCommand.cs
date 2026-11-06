using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Modules.Languages.Application.Commands.CreateCard;

public sealed record CreateVocabularyCardCommand(
    string UserId,
    string LanguageCode,
    string Word,
    string Meaning,
    string? ExampleSentence,
    string? Phonetic) : ICommand<VocabularyCardDto>;

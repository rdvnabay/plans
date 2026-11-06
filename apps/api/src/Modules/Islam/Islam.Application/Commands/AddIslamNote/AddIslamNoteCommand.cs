using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.AddIslamNote;

public sealed record AddIslamNoteCommand(
    string UserId,
    string TopicId,
    string Title,
    string Content,
    string? ReferenceSource) : ICommand<IslamNoteDto>;

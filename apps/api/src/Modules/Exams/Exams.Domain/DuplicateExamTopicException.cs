using PersonalHub.BuildingBlocks.Domain;

namespace PersonalHub.Modules.Exams.Domain;

/// <summary>An exam topic with the same identity already exists in the subject.</summary>
public sealed class DuplicateExamTopicException(string message) : DuplicateEntityException(message);

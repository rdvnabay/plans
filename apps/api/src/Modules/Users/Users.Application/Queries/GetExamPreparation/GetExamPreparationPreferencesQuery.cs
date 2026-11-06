using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Users.Application.Contracts;

namespace PersonalHub.Modules.Users.Application.Queries.GetExamPreparation;

public sealed record GetExamPreparationPreferencesQuery(string UserId) : IQuery<ExamPreparationPreferencesResponse?>;

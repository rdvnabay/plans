using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Languages.Application.Contracts;

namespace PersonalHub.Modules.Languages.Application.Queries.GetProfiles;

public sealed record GetLanguageProfilesQuery(string UserId) : IQuery<IReadOnlyList<LanguageProfileDto>>;

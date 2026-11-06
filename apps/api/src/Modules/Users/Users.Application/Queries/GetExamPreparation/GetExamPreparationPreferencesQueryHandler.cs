using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Exams.Contracts;
using PersonalHub.Modules.Users.Application.Abstractions;
using PersonalHub.Modules.Users.Application.Contracts;

namespace PersonalHub.Modules.Users.Application.Queries.GetExamPreparation;

internal sealed class GetExamPreparationPreferencesQueryHandler(
    IUserPreferencesRepository repository) : IQueryHandler<GetExamPreparationPreferencesQuery, ExamPreparationPreferencesResponse?>
{
    public async Task<ExamPreparationPreferencesResponse?> HandleAsync(
        GetExamPreparationPreferencesQuery query,
        CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(query.UserId, out var userId))
        {
            return new ExamPreparationPreferencesResponse(ExamTypeKeys.Tyt, null, null);
        }

        return await repository.GetExamPreparationAsync(userId, cancellationToken);
    }
}

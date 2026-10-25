using PersonalHub.Application.Modules.UserPreferences.Abstractions;
using PersonalHub.Application.Modules.UserPreferences.Contracts;
using PersonalHub.Modules.Exams.Contracts;

namespace PersonalHub.Application.Modules.UserPreferences.Queries.GetExamPreparation;

public sealed class GetExamPreparationPreferencesQueryHandler(IUserPreferencesRepository repository)
{
    public async Task<ExamPreparationPreferencesResponse?> HandleAsync(GetExamPreparationPreferencesQuery query, CancellationToken cancellationToken = default)
    {
        if (!Guid.TryParse(query.UserId, out var userId))
            return new ExamPreparationPreferencesResponse(ExamTypeKeys.Tyt, null, null);
        return await repository.GetExamPreparationAsync(userId, cancellationToken);
    }
}

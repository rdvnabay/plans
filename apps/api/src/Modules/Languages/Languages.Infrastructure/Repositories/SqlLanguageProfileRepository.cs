using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Language;
using PersonalHub.Modules.Languages.Infrastructure.Persistence;

namespace PersonalHub.Modules.Languages.Infrastructure.Repositories;

internal sealed class SqlLanguageProfileRepository(LanguagesDbContext context) : ILanguageProfileRepository
{
    public Task<LanguageProfile?> GetTrackedByOwnerAsync(
        string userId,
        string languageCode,
        CancellationToken cancellationToken = default) =>
        context.LanguageProfiles.FirstOrDefaultAsync(
            profile => profile.UserId == userId && profile.LanguageCode == languageCode,
            cancellationToken);

    public void Add(LanguageProfile profile) => context.LanguageProfiles.Add(profile);

    public void Remove(LanguageProfile profile) => context.LanguageProfiles.Remove(profile);
}

using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Exams.Infrastructure.Persistence;

namespace PersonalHub.Modules.Exams.Infrastructure.Seeding;

internal static class ExamsDataSeeder
{
    public static async Task SeedCurriculumAsync(
        ExamsDbContext context,
        CancellationToken cancellationToken = default)
    {
        var seededSubjects = ExamCurriculumCatalog.Create();
        var subjectIds = seededSubjects.Select(subject => subject.Id).ToHashSet(StringComparer.Ordinal);
        var existingSubjects = await context.ExamSubjects
            .Include(subject => subject.Topics)
            .Where(subject => subjectIds.Contains(subject.Id))
            .ToDictionaryAsync(subject => subject.Id, StringComparer.Ordinal, cancellationToken);

        foreach (var seed in seededSubjects)
        {
            if (!existingSubjects.TryGetValue(seed.Id, out var existing))
            {
                await context.ExamSubjects.AddAsync(seed, cancellationToken);
                continue;
            }

            existing.ApplyCatalogDetails(seed.ExamType, seed.Name, seed.Icon);
            foreach (var topicSeed in seed.Topics)
                existing.ApplyCatalogTopic(topicSeed.Id, topicSeed.Name, topicSeed.Order);
        }

        await context.SaveChangesAsync(cancellationToken);
    }
}

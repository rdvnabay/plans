using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Exams.Domain;
using PersonalHub.Modules.Exams.Infrastructure.Persistence;

namespace PersonalHub.Modules.Exams.Infrastructure.Seeding;

internal static class ExamsDataSeeder
{
    public static async Task SeedCurriculumAsync(
        ExamsDbContext context,
        CancellationToken cancellationToken = default)
    {
        var seededSubjects = ExamCurriculumCatalog.Create();
        var existingSubjects = await context.ExamSubjects
            .Include(subject => subject.Topics)
            .ToListAsync(cancellationToken);

        var existingMap = existingSubjects
            .GroupBy(subject => (subject.ExamType, subject.Name))
            .ToDictionary(group => group.Key, group => group.First());

        foreach (var seed in seededSubjects)
        {
            if (!existingMap.TryGetValue((seed.ExamType, seed.Name), out var existing))
            {
                await context.ExamSubjects.AddAsync(seed, cancellationToken);
                continue;
            }

            existing.ApplyCatalogDetails(seed.ExamType, seed.Name, seed.Icon);

            var existingTopicMap = existing.Topics
                .GroupBy(topic => topic.Name, StringComparer.Ordinal)
                .ToDictionary(group => group.Key, group => group.First(), StringComparer.Ordinal);

            foreach (var topicSeed in seed.Topics)
            {
                if (existingTopicMap.TryGetValue(topicSeed.Name, out var existingTopic))
                {
                    existingTopic.Revise(topicSeed.Name, topicSeed.Order);
                }
                else
                {
                    existing.AddTopic(topicSeed.Id, topicSeed.Name, topicSeed.Order);
                }
            }
        }

        await context.SaveChangesAsync(cancellationToken);
    }
}

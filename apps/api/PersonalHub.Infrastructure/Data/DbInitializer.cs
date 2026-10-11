using Microsoft.EntityFrameworkCore;

namespace PersonalHub.Infrastructure.Data;

public static class DbInitializer
{
    public static async Task InitializeAsync(PersonalHubDbContext context, CancellationToken cancellationToken = default)
    {
        await context.Database.EnsureCreatedAsync(cancellationToken);

        // EnsureCreated does not evolve existing schemas, so add newly introduced columns safely.
        await context.Database.ExecuteSqlRawAsync("IF COL_LENGTH('StudySessions', 'EmptyCount') IS NULL ALTER TABLE StudySessions ADD EmptyCount int NULL;", cancellationToken);

        var seededSubjects = ExamCurriculumCatalog.Create();
        var subjectIds = seededSubjects.Select(subject => subject.Id).ToHashSet(StringComparer.Ordinal);
        var existingSubjects = await context.ExamSubjects
            .Include(subject => subject.Topics)
            .Where(subject => subjectIds.Contains(subject.Id))
            .ToDictionaryAsync(subject => subject.Id, cancellationToken);

        foreach (var seed in seededSubjects)
        {
            if (!existingSubjects.TryGetValue(seed.Id, out var existing))
            {
                await context.ExamSubjects.AddAsync(seed, cancellationToken);
                continue;
            }

            existing.ExamType = seed.ExamType;
            existing.Name = seed.Name;
            existing.Icon = seed.Icon;

            var existingTopics = existing.Topics.ToDictionary(topic => topic.Id, StringComparer.Ordinal);
            foreach (var topicSeed in seed.Topics)
            {
                if (existingTopics.TryGetValue(topicSeed.Id, out var topic))
                {
                    topic.Name = topicSeed.Name;
                    topic.Order = topicSeed.Order;
                    continue;
                }

                existing.Topics.Add(topicSeed);
            }
        }

        await context.SaveChangesAsync(cancellationToken);
    }
}

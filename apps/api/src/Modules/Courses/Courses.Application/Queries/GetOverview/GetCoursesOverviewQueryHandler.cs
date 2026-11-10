using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Courses.Application.Contracts;
using PersonalHub.Modules.Courses.Application.Mapping;
using PersonalHub.Modules.Courses.Domain.Abstractions;
using PersonalHub.Modules.Courses.Domain.Courses;

namespace PersonalHub.Modules.Courses.Application.Queries.GetOverview;

internal sealed class GetCoursesOverviewQueryHandler(
    ICourseSettingsRepository settingsRepository,
    ICourseRepository courseRepository,
    ICourseSlotRepository slotRepository,
    TimeProvider timeProvider) : IQueryHandler<GetCoursesOverviewQuery, CoursesOverviewDto>
{
    public async Task<CoursesOverviewDto> HandleAsync(
        GetCoursesOverviewQuery query,
        CancellationToken cancellationToken = default)
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var settings = await settingsRepository.GetByUserIdAsync(query.UserId, cancellationToken)
            ?? CourseSettings.CreateDefault(CourseSettingsId.New(), query.UserId, now);

        var courses = await courseRepository.GetAllByUserIdAsync(query.UserId, cancellationToken);
        var slots = await slotRepository.GetByUserIdAsync(query.UserId, asNoTracking: true, cancellationToken);

        var courseById = courses.ToDictionary(course => course.Id);
        var slotDtos = new List<CourseSlotDto>(slots.Count);

        foreach (var slot in slots)
        {
            if (courseById.TryGetValue(slot.CourseId, out var course))
            {
                slotDtos.Add(CoursesMapper.ToDto(slot, course));
            }
        }

        return new CoursesOverviewDto(
            CoursesMapper.ToDto(settings),
            courses.Select(CoursesMapper.ToDto).ToList(),
            slotDtos);
    }
}

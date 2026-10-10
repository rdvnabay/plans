namespace PersonalHub.Domain.Entities;

public class IslamTopic
{
    public string Id { get; set; } = string.Empty;
    public string CategoryId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int Order { get; set; }
}

public class IslamCategory
{
    public string Id { get; set; } = string.Empty; // quran, fiqh, aqidah, sirah, ahlak, hadith
    public string Name { get; set; } = string.Empty;
    public string Icon { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
    public List<IslamTopic> Topics { get; set; } = new();
}

public class IslamStudyNote
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string UserId { get; set; } = string.Empty;
    public string TopicId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty; // Markdown
    public string? ReferenceSource { get; set; }        // Kitap, ayet, hadis no
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

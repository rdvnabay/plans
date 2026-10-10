using PersonalHub.Domain.Enums;

namespace PersonalHub.Domain.Entities;

public class ExamTopic
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public int Order { get; set; }
}

public class ExamSubject
{
    public string Id { get; set; } = string.Empty;
    public ExamType ExamType { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Icon { get; set; } = string.Empty;
    public List<ExamTopic> Topics { get; set; } = new();
}

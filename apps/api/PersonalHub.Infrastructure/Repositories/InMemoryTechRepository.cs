using System.Collections.Concurrent;
using PersonalHub.Application.Interfaces;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Infrastructure.Repositories;

public class InMemoryTechRepository : ITechRepository
{
    private readonly List<TechPhase> _phases = new();
    private readonly ConcurrentDictionary<Guid, TechPortfolioProject> _projects = new();

    public InMemoryTechRepository()
    {
        // 6 Aşamalı Yazılım & YZ Yol Haritası Seed
        var p1 = new TechPhase
        {
            Id = "phase_1",
            PhaseNumber = "01",
            Title = "Yazılım Temelleri & Python",
            Subtitle = "Sözdizimi, Veri Yapıları, OOP ve Algoritmalar",
            Order = 1,
            Topics = new()
            {
                new() { Id = "py_syntax", PhaseId = "phase_1", Title = "Python Sözdizimi & Tip Sistemi", Tag = "dev", Status = TechTopicStatus.Completed, Order = 1 },
                new() { Id = "py_oop", PhaseId = "phase_1", Title = "Nesne Yönelimli Programlama (OOP)", Tag = "dev", Status = TechTopicStatus.Completed, Order = 2 },
                new() { Id = "py_dsa", PhaseId = "phase_1", Title = "Veri Yapıları & Algoritmik Düşünce", Tag = "dev", Status = TechTopicStatus.Learning, Order = 3 },
                new() { Id = "py_git", PhaseId = "phase_1", Title = "Git, GitHub & Versiyon Kontrolü", Tag = "dev", Status = TechTopicStatus.Completed, Order = 4 }
            }
        };

        var p2 = new TechPhase
        {
            Id = "phase_2",
            PhaseNumber = "02",
            Title = "Yapay Zeka İçin Matematik",
            Subtitle = "Lineer Cebir, Calculus, Olasılık & İstatistik",
            Order = 2,
            Topics = new()
            {
                new() { Id = "math_linear", PhaseId = "phase_2", Title = "Lineer Cebir: Vektörler & Matrisler", Tag = "math", Status = TechTopicStatus.Completed, Order = 1 },
                new() { Id = "math_calculus", PhaseId = "phase_2", Title = "Calculus: Türev, Gradyan & Optimizasyon", Tag = "math", Status = TechTopicStatus.Learning, Order = 2 },
                new() { Id = "math_stats", PhaseId = "phase_2", Title = "Olasılık Dağılımları & Bayesyen İstatistik", Tag = "math", Status = TechTopicStatus.Planned, Order = 3 },
                new() { Id = "math_numpy", PhaseId = "phase_2", Title = "NumPy & SciPy ile Sayısal Hesaplama", Tag = "dev", Status = TechTopicStatus.Learning, Order = 4 }
            }
        };

        var p3 = new TechPhase
        {
            Id = "phase_3",
            PhaseNumber = "03",
            Title = "Klasik Makine Öğrenmesi (ML)",
            Subtitle = "Gözetimli/Gözetimsiz Öğrenme & Scikit-Learn",
            Order = 3,
            Topics = new()
            {
                new() { Id = "ml_reg", PhaseId = "phase_3", Title = "Lineer & Lojistik Regresyon", Tag = "ai", Status = TechTopicStatus.Completed, Order = 1 },
                new() { Id = "ml_trees", PhaseId = "phase_3", Title = "Karar Ağaçları & Random Forest", Tag = "ai", Status = TechTopicStatus.Learning, Order = 2 },
                new() { Id = "ml_eval", PhaseId = "phase_3", Title = "Model Değerlendirme (Cross-Validation, ROC-AUC)", Tag = "ai", Status = TechTopicStatus.Planned, Order = 3 },
                new() { Id = "ml_feature", PhaseId = "phase_3", Title = "Feature Engineering & Veri Ön İşleme", Tag = "ai", Status = TechTopicStatus.Planned, Order = 4 }
            }
        };

        var p4 = new TechPhase
        {
            Id = "phase_4",
            PhaseNumber = "04",
            Title = "Derin Öğrenme (Deep Learning)",
            Subtitle = "YSA, CNN, RNN & PyTorch Mimarisi",
            Order = 4,
            Topics = new()
            {
                new() { Id = "dl_ann", PhaseId = "phase_4", Title = "Yapay Sinir Ağları & Backpropagation", Tag = "ai", Status = TechTopicStatus.Learning, Order = 1 },
                new() { Id = "dl_pytorch", PhaseId = "phase_4", Title = "PyTorch ile Tensor Mimarisi & Model Eğitimi", Tag = "dev", Status = TechTopicStatus.Planned, Order = 2 },
                new() { Id = "dl_cnn", PhaseId = "phase_4", Title = "CNN ile Bilgisayarlı Görü (Computer Vision)", Tag = "ai", Status = TechTopicStatus.Planned, Order = 3 },
                new() { Id = "dl_transfer", PhaseId = "phase_4", Title = "Transfer Learning & Önceden Eğitilmiş Modeller", Tag = "ai", Status = TechTopicStatus.Planned, Order = 4 }
            }
        };

        var p5 = new TechPhase
        {
            Id = "phase_5",
            PhaseNumber = "05",
            Title = "Büyük Dil Modelleri (LLM) & GenAI",
            Subtitle = "Transformer, RAG, Prompt Engineering, Fine-Tuning",
            Order = 5,
            Topics = new()
            {
                new() { Id = "llm_transformer", PhaseId = "phase_5", Title = "Attention Mechanism & Transformer Mimarisi", Tag = "ai", Status = TechTopicStatus.Planned, Order = 1 },
                new() { Id = "llm_rag", PhaseId = "phase_5", Title = "RAG (Retrieval-Augmented Generation) & Vektör DB", Tag = "ai", Status = TechTopicStatus.Learning, Order = 2 },
                new() { Id = "llm_prompt", PhaseId = "phase_5", Title = "İleri Seviye Prompt Engineering & Ajanlar", Tag = "ai", Status = TechTopicStatus.Planned, Order = 3 },
                new() { Id = "llm_lora", PhaseId = "phase_5", Title = "Model Fine-Tuning (LoRA, QLoRA)", Tag = "ai", Status = TechTopicStatus.Planned, Order = 4 }
            }
        };

        var p6 = new TechPhase
        {
            Id = "phase_6",
            PhaseNumber = "06",
            Title = "MLOps & Üretim Dağıtımı",
            Subtitle = "Docker, FastAPI, Model Monitoring & CI/CD",
            Order = 6,
            Topics = new()
            {
                new() { Id = "ops_api", PhaseId = "phase_6", Title = "FastAPI ile Model Servis Etme (REST API)", Tag = "dev", Status = TechTopicStatus.Completed, Order = 1 },
                new() { Id = "ops_docker", PhaseId = "phase_6", Title = "Docker & Konteynerizasyon", Tag = "dev", Status = TechTopicStatus.Learning, Order = 2 },
                new() { Id = "ops_track", PhaseId = "phase_6", Title = "MLflow / W&B ile Deney & Model Takibi", Tag = "dev", Status = TechTopicStatus.Planned, Order = 3 },
                new() { Id = "ops_cloud", PhaseId = "phase_6", Title = "Cloud Dağıtım (GCP/AWS) & Kubernetes", Tag = "dev", Status = TechTopicStatus.Planned, Order = 4 }
            }
        };

        _phases.AddRange(new[] { p1, p2, p3, p4, p5, p6 });

        // Seed Portföy Projeleri
        var proj1 = new TechPortfolioProject
        {
            UserId = "demo_user",
            Title = "PersonalHub - AI Assisted Personal OS",
            Description = "Clean Architecture, .NET 10, React 18 ve SM-2 algoritması kullanan süreç takip merkezi.",
            RepoUrl = "https://github.com/demo/personalhub",
            TechStack = new() { "C#", ".NET 10", "React", "TypeScript", "Tailwind" }
        };

        var proj2 = new TechPortfolioProject
        {
            UserId = "demo_user",
            Title = "Medical RAG Q&A Assistant",
            Description = "HuggingFace modelleri ve LangChain ile geliştirilmiş medikal soru-cevap asistanı.",
            RepoUrl = "https://github.com/demo/medical-rag",
            TechStack = new() { "Python", "LangChain", "ChromaDB", "FastAPI" }
        };

        _projects.TryAdd(proj1.Id, proj1);
        _projects.TryAdd(proj2.Id, proj2);
    }

    public Task<IEnumerable<TechPhase>> GetPhasesAsync(string userId, CancellationToken cancellationToken = default)
    {
        return Task.FromResult<IEnumerable<TechPhase>>(_phases);
    }

    public Task<TechTopic?> GetTopicByIdAsync(string userId, string topicId, CancellationToken cancellationToken = default)
    {
        var topic = _phases.SelectMany(p => p.Topics).FirstOrDefault(t => t.Id == topicId);
        return Task.FromResult(topic);
    }

    public Task AddTopicAsync(string userId, string phaseId, TechTopic topic, CancellationToken cancellationToken = default)
    {
        var phase = _phases.FirstOrDefault(p => p.Id == phaseId);
        if (phase != null)
        {
            phase.Topics.Add(topic);
        }
        return Task.CompletedTask;
    }

    public Task UpdateTopicAsync(string userId, string phaseId, TechTopic topic, CancellationToken cancellationToken = default)
    {
        var phase = _phases.FirstOrDefault(p => p.Id == phaseId);
        if (phase != null)
        {
            var idx = phase.Topics.FindIndex(t => t.Id == topic.Id);
            if (idx >= 0)
            {
                phase.Topics[idx] = topic;
            }
        }
        return Task.CompletedTask;
    }

    public Task DeleteTopicAsync(string userId, string phaseId, string topicId, CancellationToken cancellationToken = default)
    {
        var phase = _phases.FirstOrDefault(p => p.Id == phaseId);
        if (phase != null)
        {
            phase.Topics.RemoveAll(t => t.Id == topicId);
        }
        return Task.CompletedTask;
    }

    public Task UpdateTopicStatusAsync(string userId, string topicId, TechTopicStatus status, CancellationToken cancellationToken = default)
    {
        var topic = _phases.SelectMany(p => p.Topics).FirstOrDefault(t => t.Id == topicId);
        if (topic != null)
        {
            topic.Status = status;
        }
        return Task.CompletedTask;
    }

    public Task AddResourceAsync(string userId, TechResource resource, CancellationToken cancellationToken = default)
    {
        var topic = _phases.SelectMany(p => p.Topics).FirstOrDefault(t => t.Id == resource.TopicId);
        if (topic != null)
        {
            topic.Resources.Add(resource);
        }
        return Task.CompletedTask;
    }

    public Task ToggleResourceAsync(string userId, Guid resourceId, CancellationToken cancellationToken = default)
    {
        var resource = _phases.SelectMany(p => p.Topics).SelectMany(t => t.Resources).FirstOrDefault(r => r.Id == resourceId);
        if (resource != null)
        {
            resource.IsCompleted = !resource.IsCompleted;
        }
        return Task.CompletedTask;
    }

    public Task<IEnumerable<TechPortfolioProject>> GetProjectsAsync(string userId, CancellationToken cancellationToken = default)
    {
        var result = _projects.Values.Where(p => p.UserId == userId).OrderByDescending(p => p.CreatedAt).AsEnumerable();
        return Task.FromResult(result);
    }

    public Task AddProjectAsync(TechPortfolioProject project, CancellationToken cancellationToken = default)
    {
        _projects.TryAdd(project.Id, project);
        return Task.CompletedTask;
    }

    public Task DeleteProjectAsync(string userId, Guid projectId, CancellationToken cancellationToken = default)
    {
        if (_projects.TryGetValue(projectId, out var project) && project.UserId == userId)
            _projects.TryRemove(projectId, out _);
        return Task.CompletedTask;
    }
}

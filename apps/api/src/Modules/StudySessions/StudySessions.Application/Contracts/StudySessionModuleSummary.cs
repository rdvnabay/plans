using PersonalHub.BuildingBlocks.Domain.SharedKernel;

namespace PersonalHub.Modules.StudySessions.Application.Contracts;

public sealed record StudySessionModuleSummary(ModuleType ModuleType, int TotalMinutes, int SessionCount);

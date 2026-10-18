using PersonalHub.Domain.SharedKernel;

namespace PersonalHub.Application.Modules.Activity.Contracts;

public sealed record StudySessionModuleSummary(ModuleType ModuleType, int TotalMinutes, int SessionCount);

using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.DataProtection.KeyManagement;
using Microsoft.AspNetCore.DataProtection.Repositories;
using Microsoft.Extensions.Options;

namespace PersonalHub.Api.Configuration;

public static class DataProtectionServiceCollectionExtensions
{
    private const string ApplicationName = "PersonalHub";

    /// <summary>
    /// Outside Development, keys persist to the configured directory and the API does not start without it.
    /// Equivalent to PersistKeysToFileSystem, but the path comes from validated options.
    /// </summary>
    public static IServiceCollection AddPersonalHubDataProtection(
        this IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddDataProtection().SetApplicationName(ApplicationName);
        if (environment.IsDevelopment())
            return services;

        services.AddOptions<DataProtectionKeyOptions>()
            .Bind(configuration.GetSection(DataProtectionKeyOptions.SectionName))
            .Validate(static options => !string.IsNullOrWhiteSpace(options.KeysPath), "DataProtection:KeysPath must be configured outside Development.")
            .ValidateOnStart();

        services.AddOptions<KeyManagementOptions>()
            .Configure<IOptions<DataProtectionKeyOptions>, ILoggerFactory>(static (keyManagement, keys, loggerFactory) =>
                keyManagement.XmlRepository = new FileSystemXmlRepository(new DirectoryInfo(keys.Value.KeysPath), loggerFactory));

        return services;
    }
}

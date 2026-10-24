using System.Text.Json;

namespace PisonetClientApp
{
    public static class AppConfig
    {
        public static string BaseUrl { get; set; } = "http://15.15.19.45/api";
        public static string ApiToken { get; set; } = "pisonet_secure_token_2024_change_in_production";
        public static string MachineCode { get; set; } = "PC-01";
        public static int CoinsPerMinute { get; set; } = 5;

        static AppConfig()
        {
            LoadConfig();
        }

        private static void LoadConfig()
        {
            try
            {
                string configPath = Path.Combine(
                    AppDomain.CurrentDomain.BaseDirectory,
                    "appsettings.json"
                );

                if (File.Exists(configPath))
                {
                    string json = File.ReadAllText(configPath);
                    var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
                    var config = JsonSerializer.Deserialize<ConfigModel>(json, options);

                    if (config != null)
                    {
                        BaseUrl = config.BaseUrl ?? BaseUrl;
                        ApiToken = config.ApiToken ?? ApiToken;
                        MachineCode = config.MachineCode ?? MachineCode;
                        CoinsPerMinute = config.CoinsPerMinute;
                    }
                }
            }
            catch
            {
                // Use default values if config load fails
            }
        }

        private class ConfigModel
        {
            public string? BaseUrl { get; set; }
            public string? ApiToken { get; set; }
            public string? MachineCode { get; set; }
            public int CoinsPerMinute { get; set; } = 5;
        }
    }
}

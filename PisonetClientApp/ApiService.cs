using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace PisonetClientApp
{
    public static class ApiService
    {
        private static readonly HttpClient _http = new();

        private static HttpRequestMessage BuildRequest(HttpMethod method, string path, object? body = null)
        {
            var req = new HttpRequestMessage(method, AppConfig.BaseUrl + path);
            req.Headers.Add("X-API-Token", AppConfig.ApiToken);
            if (body != null)
                req.Content = new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json");
            return req;
        }

        private static async Task<JsonObject?> SendAsync(HttpMethod method, string path, object? body = null)
        {
            try
            {
                var resp = await _http.SendAsync(BuildRequest(method, path, body));
                var json = await resp.Content.ReadAsStringAsync();
                return JsonNode.Parse(json)?.AsObject();
            }
            catch { return null; }
        }

        // ── Machine ──────────────────────────────────────────────────────────
        public static Task<JsonObject?> SendHeartbeat()
            => SendAsync(HttpMethod.Post, $"/machines/{AppConfig.MachineCode}/heartbeat");

        public static Task<JsonObject?> GetMachine()
            => SendAsync(HttpMethod.Get, $"/machines/{AppConfig.MachineCode}");

        // ── Session ──────────────────────────────────────────────────────────
        public static Task<JsonObject?> GetActiveSession()
            => SendAsync(HttpMethod.Get, $"/machines/{AppConfig.MachineCode}/session");

        public static Task<JsonObject?> StartSession(string userName, int minutes)
            => SendAsync(HttpMethod.Post, "/sessions/start", new
            {
                machine_code = AppConfig.MachineCode,
                user_name = userName,
                minutes
            });

        public static Task<JsonObject?> EndSession(string sessionId)
            => SendAsync(HttpMethod.Put, $"/sessions/{sessionId}/end");

        public static Task<JsonObject?> ExtendSession(string sessionId, int additionalMinutes)
            => SendAsync(HttpMethod.Put, $"/sessions/{sessionId}/extend", new
            {
                additional_minutes = additionalMinutes
            });

        // ── Coins ─────────────────────────────────────────────────────────────
        public static Task<JsonObject?> InsertCoins(int coins, int minutes, decimal amount)
            => SendAsync(HttpMethod.Post, "/coins/insert", new
            {
                machine_code = AppConfig.MachineCode,
                coins_inserted = coins,
                minutes_purchased = minutes,
                amount
            });

        public static Task<JsonObject?> GetPendingCoins()
            => SendAsync(HttpMethod.Get, $"/machines/{AppConfig.MachineCode}/coins/pending");

        public static Task<JsonObject?> DoneCoins()
            => SendAsync(HttpMethod.Post, $"/machines/{AppConfig.MachineCode}/coins/done");

        public static Task<JsonObject?> CancelCoins()
            => SendAsync(HttpMethod.Post, $"/machines/{AppConfig.MachineCode}/coins/cancel");
        
        public static async Task<bool> OpenCoinSlot()
        {
            try
            {
                var baseUrl = AppConfig.BaseUrl.Replace("/api", "");
                var req = new HttpRequestMessage(HttpMethod.Post, $"{baseUrl}/coin-test/open-slot/{AppConfig.MachineCode}");
                var resp = await _http.SendAsync(req);
                return resp.IsSuccessStatusCode;
            }
            catch { return false; }
        }
        
        public static async Task<bool> CloseCoinSlot()
        {
            try
            {
                var baseUrl = AppConfig.BaseUrl.Replace("/api", "");
                var req = new HttpRequestMessage(HttpMethod.Post, $"{baseUrl}/coin-test/close-slot/{AppConfig.MachineCode}");
                var resp = await _http.SendAsync(req);
                return resp.IsSuccessStatusCode;
            }
            catch { return false; }
        }
    }
}

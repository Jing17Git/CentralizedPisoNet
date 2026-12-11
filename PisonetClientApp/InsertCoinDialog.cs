namespace PisonetClientApp
{
    public partial class InsertCoinDialog : Form
    {
        public event Func<int, int, decimal, Task>? OnSessionStarted;

        private int _coins = 0;
        private readonly System.Windows.Forms.Timer _updateTimer = new() { Interval = 1000 };

        public InsertCoinDialog()
        {
            InitializeComponent();
            
            // Wire up button events
            btnAddCoin.Click += (_, _) => AddCoin(1);
            insCoinBtnDone.Click += InsCoinBtnDone_Click;
            insCoinBtnCancel.Click += (_, _) => this.Close();
            
            // Start polling for pending coins from physical slot
            _updateTimer.Tick += async (_, _) => await UpdatePendingCoins();
            _updateTimer.Start();
        }
        
        private async Task UpdatePendingCoins()
        {
            try
            {
                var result = await ApiService.GetPendingCoins();
                if (result?["success"]?.GetValue<bool>() == true)
                {
                    int pendingCoins = result["pending"]?["coins"]?.GetValue<int>() ?? 0;
                    int pendingMinutes = result["pending"]?["minutes"]?.GetValue<int>() ?? 0;
                    
                    if (pendingCoins > 0)
                    {
                        _coins = pendingCoins;
                        insCoinLabel.Text = _coins.ToString();
                        this.Text = $"Coins detected: {_coins} coin(s) = {pendingMinutes} minutes";
                    }
                }
            }
            catch { }
        }

        public void AddCoin(int amount = 1)
        {
            _coins += amount;
            insCoinLabel.Text = _coins.ToString();
        }

        private async void InsCoinBtnDone_Click(object? sender, EventArgs e)
        {
            _updateTimer.Stop();
            
            if (_coins <= 0) { this.Close(); return; }

            int minutes = _coins * AppConfig.CoinsPerMinute;
            decimal amount = _coins;

            if (OnSessionStarted != null)
                await OnSessionStarted(_coins, minutes, amount);

            this.Close();
        }
        
        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            _updateTimer.Stop();
            base.OnFormClosing(e);
        }
    }
}

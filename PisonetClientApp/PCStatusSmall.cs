namespace PisonetClientApp
{
    public partial class PCStatusSmall : Form
    {
        private PCStatusBig? _bigStatus;
        private Lockscreen? _lockscreen;

        public PCStatusSmall(Lockscreen? lockscreen = null)
        {
            InitializeComponent();
            _lockscreen = lockscreen;

            this.StartPosition = FormStartPosition.Manual;
            this.Opacity = 0.90;
            int margin = 10;
            this.Location = new Point(
                Screen.PrimaryScreen!.WorkingArea.Width - this.Width - margin, margin);

            // Toggle expand button
            button1.Click += (_, _) =>
            {
                if (_bigStatus == null || _bigStatus.IsDisposed)
                {
                    _bigStatus = new PCStatusBig(_lockscreen);
                    _bigStatus.Show();
                }
                else
                {
                    _bigStatus.BringToFront();
                }
            };
            
            // Insert Coin button
            button2.Click += async (_, _) =>
            {
                await ApiService.OpenCoinSlot();
                
                var dlg = new InsertCoinDialog();
                
                dlg.OnSessionStarted += async (coins, minutes, amount) =>
                {
                    try
                    {
                        await ApiService.DoneCoins();
                        await ApiService.CloseCoinSlot();
                        await Task.Delay(1000);
                    }
                    catch (Exception ex)
                    {
                        MessageBox.Show($"Error: {ex.Message}", "Error", MessageBoxButtons.OK, MessageBoxIcon.Error);
                        await ApiService.CloseCoinSlot();
                    }
                };
                
                dlg.FormClosed += async (s, args) =>
                {
                    var pendingResult = await ApiService.GetPendingCoins();
                    if (pendingResult?["success"]?.GetValue<bool>() == true)
                    {
                        int pendingCoins = pendingResult["pending"]?["coins"]?.GetValue<int>() ?? 0;
                        if (pendingCoins > 0)
                        {
                            await ApiService.CancelCoins();
                        }
                    }
                    await ApiService.CloseCoinSlot();
                };
                
                dlg.ShowDialog(this);
            };
        }

        public void UpdateTime(string timeText)
        {
            if (InvokeRequired) { Invoke(() => UpdateTime(timeText)); return; }
            remainingTimeLabel.Text = timeText;
            _bigStatus?.UpdateTime(timeText);
        }
    }
}

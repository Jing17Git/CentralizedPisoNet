namespace PisonetClientApp
{
    public partial class PCStatusBig : Form
    {
        private Lockscreen? _lockscreen;
        
        public PCStatusBig(Lockscreen? lockscreen = null)
        {
            InitializeComponent();
            _lockscreen = lockscreen;

            this.StartPosition = FormStartPosition.Manual;
            this.Opacity = 0.90;
            int margin = 10;
            this.Location = new Point(
                Screen.PrimaryScreen!.WorkingArea.Width - this.Width - margin, margin);

            button2.Click += (_, _) => this.Hide();
            
            // Insert Coin button - properly open slot and handle coins
            button3.Click += async (_, _) =>
            {
                // Open coin slot
                await ApiService.OpenCoinSlot();
                
                var dlg = new InsertCoinDialog();
                
                // Handle Done button
                dlg.OnSessionStarted += async (coins, minutes, amount) =>
                {
                    try
                    {
                        // Process coins
                        await ApiService.DoneCoins();
                        
                        // Close slot after processing
                        await ApiService.CloseCoinSlot();
                        
                        // Give server time to update session
                        await Task.Delay(1000);
                    }
                    catch (Exception ex)
                    {
                        MessageBox.Show($"Error: {ex.Message}", "Error", MessageBoxButtons.OK, MessageBoxIcon.Error);
                        await ApiService.CloseCoinSlot();
                    }
                };
                
                // Handle Cancel/Close
                dlg.FormClosed += async (s, args) =>
                {
                    // Check for pending coins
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
            
            // Minimise to small
            button1.Click += (_, _) => this.Hide();
        }

        public void UpdateTime(string timeText)
        {
            if (InvokeRequired) { Invoke(() => UpdateTime(timeText)); return; }
            label6.Text = timeText;
        }

        public void UpdateMember(string name) 
        { 
            if (InvokeRequired) { Invoke(() => UpdateMember(name)); return; }
            memberNameLabel.Text = name;
        }
    }
}

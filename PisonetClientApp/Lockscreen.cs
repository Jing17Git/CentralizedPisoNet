using System.Drawing.Drawing2D;
using System.Text.Json.Nodes;

namespace PisonetClientApp
{
    public partial class Lockscreen : Form
    {
        private readonly System.Windows.Forms.Timer _heartbeatTimer = new() { Interval = 30_000 };
        private readonly System.Windows.Forms.Timer _pollTimer = new() { Interval = 5_000 };
        private readonly System.Windows.Forms.Timer _coinPollTimer = new() { Interval = 2_000 };
        private readonly System.Windows.Forms.Timer _countdownTimer = new() { Interval = 1_000 };
        private int _remainingSeconds = 0;
        private string? _activeSessionId;
        private PCStatusSmall? _statusSmall;
        private PCStatusBig? _statusBig;

        public Lockscreen()
        {
            InitializeComponent();
            this.SetStyle(ControlStyles.SupportsTransparentBackColor, true);
            panel1.BackColor = Color.FromArgb(120, 30, 30, 30);

            _heartbeatTimer.Tick += async (_, _) => await ApiService.SendHeartbeat();
            _pollTimer.Tick += async (_, _) => await PollSessionAsync();
            _coinPollTimer.Tick += async (_, _) => await CheckPendingCoins();
            _countdownTimer.Tick += OnCountdownTick;
        }

        private void CenterPanel()
        {
            panel1.Left = (this.ClientSize.Width - panel1.Width) / 2;
            panel1.Top = (this.ClientSize.Height - panel1.Height) / 2;
        }

        protected override void OnShown(EventArgs e)
        {
            base.OnShown(e);
            CenterPanel();

            var path = new GraphicsPath();
            int radius = 30;
            path.AddArc(0, 0, radius, radius, 180, 90);
            path.AddArc(panel1.Width - radius, 0, radius, radius, 270, 90);
            path.AddArc(panel1.Width - radius, panel1.Height - radius, radius, radius, 0, 90);
            path.AddArc(0, panel1.Height - radius, radius, radius, 90, 90);
            path.CloseFigure();
            panel1.Region = new Region(path);
        }

        private void Lockscreen_Resize(object sender, EventArgs e) => CenterPanel();

        private async void Lockscreen_Load(object sender, EventArgs e)
        {
            // Display machine code on the PC# label
            label2.Text = AppConfig.MachineCode.Replace("PC-", "");

            // Clear any old active sessions for this machine before starting
            await ClearOldSessions();
            
            await ApiService.SendHeartbeat();
            await PollSessionAsync();

            _heartbeatTimer.Start();
            _pollTimer.Start();
            // DO NOT auto-start coin polling - only start when user clicks Insert Coin
        }
        
        private async Task ClearOldSessions()
        {
            try
            {
                var result = await ApiService.GetActiveSession();
                if (result?["success"]?.GetValue<bool>() == true)
                {
                    var sessionId = result["data"]?["session_id"]?.GetValue<string>();
                    if (sessionId != null)
                    {
                        await ApiService.EndSession(sessionId);
                    }
                }
            }
            catch { }
        }

        private async Task CheckPendingCoins()
        {
            // DISABLED - Let InsertCoinDialog handle all coin detection
            // This prevents race condition where coins are auto-processed
            // before user clicks Done button
        }

        private async Task PollSessionAsync()
        {
            var result = await ApiService.GetActiveSession();
            bool hasSession = result?["success"]?.GetValue<bool>() == true;

            if (hasSession)
            {
                var data = result!["data"]?.AsObject();
                _activeSessionId = data?["session_id"]?.GetValue<string>();
                int serverMinutes = data?["remaining_time"]?.GetValue<int>() ?? 0;
                int serverSeconds = serverMinutes * 60;

                // Only sync with server on FIRST poll (timer not running yet)
                // OR if time significantly increased (user added coins)
                // Don't reset if server time is just slightly higher (server never decrements)
                if (!_countdownTimer.Enabled)
                {
                    // First time - set initial time
                    _remainingSeconds = serverSeconds;
                }
                else if (serverSeconds > _remainingSeconds + 60)
                {
                    // Time increased by more than 1 minute (coins added)
                    _remainingSeconds = serverSeconds;
                }
                // Otherwise, keep local countdown running without resetting

                if (this.Visible)
                    HideLockscreen();

                if (!_countdownTimer.Enabled)
                    _countdownTimer.Start();

                UpdateStatusForms((int)Math.Ceiling(_remainingSeconds / 60.0));
            }
            else
            {
                _activeSessionId = null;
                _countdownTimer.Stop();
                if (!this.Visible)
                    ShowLockscreen();
            }
        }

        private void OnCountdownTick(object? sender, EventArgs e)
        {
            if (_remainingSeconds > 0)
            {
                _remainingSeconds--;
                var ts = TimeSpan.FromSeconds(_remainingSeconds);
                UpdateStatusForms((int)Math.Ceiling(ts.TotalMinutes));

                label4.Text = ts.ToString(@"mm\:ss");
            }
            else
            {
                _countdownTimer.Stop();
                if (_activeSessionId != null)
                    _ = ApiService.EndSession(_activeSessionId);
                ShowLockscreen();
            }
        }

        private void UpdateStatusForms(int remainingMinutes)
        {
            // Use actual remaining seconds for accurate display
            var ts = TimeSpan.FromSeconds(_remainingSeconds);
            string timeText = ts.ToString(@"hh\:mm\:ss");

            if (_statusSmall != null && !_statusSmall.IsDisposed)
                _statusSmall.UpdateTime(timeText);
            if (_statusBig != null && !_statusBig.IsDisposed)
                _statusBig.UpdateTime(timeText);
        }

        private void HideLockscreen()
        {
            if (InvokeRequired) { Invoke(HideLockscreen); return; }
            this.Hide();

            if (_statusSmall == null || _statusSmall.IsDisposed)
            {
                _statusSmall = new PCStatusSmall(this);
                _statusSmall.Show();
            }
        }

        private void ShowLockscreen()
        {
            if (InvokeRequired) { Invoke(ShowLockscreen); return; }
            _statusSmall?.Hide();
            _statusBig?.Hide();
            this.Show();
            this.BringToFront();
        }

        // Insert Coin button on lockscreen
        private async void button2_Click(object sender, EventArgs e)
        {
            // Open coin slot when dialog opens
            await ApiService.OpenCoinSlot();
            
            var dlg = new InsertCoinDialog();
            
            dlg.OnSessionStarted += async (coins, minutes, amount) =>
            {
                try
                {
                    // Process pending coins - creates/extends session and Transaction record
                    var doneResult = await ApiService.DoneCoins();
                    
                    // Close coin slot AFTER processing coins
                    await ApiService.CloseCoinSlot();
                    
                    // Give server a moment to process
                    await Task.Delay(500);
                    
                    // Refresh session status immediately
                    await PollSessionAsync();
                    
                    // Force another poll after 1 second to ensure we get the updated session
                    await Task.Delay(1000);
                    await PollSessionAsync();
                }
                catch (Exception ex)
                {
                    MessageBox.Show($"Error: {ex.Message}", "Error", MessageBoxButtons.OK, MessageBoxIcon.Error);
                    await ApiService.CloseCoinSlot();
                }
            };
            
            // When dialog closes via Cancel (NOT Done), close slot and clear pending
            dlg.FormClosed += async (s, args) =>
            {
                // Check if coins were processed (Done was clicked)
                // If not, cancel and close slot
                var pendingResult = await ApiService.GetPendingCoins();
                if (pendingResult?["success"]?.GetValue<bool>() == true)
                {
                    int pendingCoins = pendingResult["pending"]?["coins"]?.GetValue<int>() ?? 0;
                    if (pendingCoins > 0)
                    {
                        // User cancelled with pending coins - cancel them
                        await ApiService.CancelCoins();
                    }
                }
                await ApiService.CloseCoinSlot();
            };
            
            dlg.ShowDialog(this);
        }
    }
}

namespace PisonetClientApp
{
    partial class Lockscreen
    {
        /// <summary>
        /// Required designer variable.
        /// </summary>
        private System.ComponentModel.IContainer components = null;

        /// <summary>
        /// Clean up any resources being used.
        /// </summary>
        /// <param name="disposing">true if managed resources should be disposed; otherwise, false.</param>
        protected override void Dispose(bool disposing)
        {
            if (disposing && (components != null))
            {
                components.Dispose();
            }
            base.Dispose(disposing);
        }

        #region Windows Form Designer generated code

        /// <summary>
        /// Required method for Designer support - do not modify
        /// the contents of this method with the code editor.
        /// </summary>
        private void InitializeComponent()
        {
            System.ComponentModel.ComponentResourceManager resources = new System.ComponentModel.ComponentResourceManager(typeof(Lockscreen));
            button1 = new Button();
            panel1 = new Panel();
            insCoinLockScreenBtn = new Button();
            label4 = new Label();
            label3 = new Label();
            label2 = new Label();
            label1 = new Label();
            panel1.SuspendLayout();
            SuspendLayout();
            // 
            // button1
            // 
            button1.BackgroundImage = (Image)resources.GetObject("button1.BackgroundImage");
            button1.BackgroundImageLayout = ImageLayout.Zoom;
            button1.Cursor = Cursors.Hand;
            button1.Location = new Point(165, 465);
            button1.Name = "button1";
            button1.Size = new Size(54, 53);
            button1.TabIndex = 0;
            button1.UseVisualStyleBackColor = true;
            // 
            // panel1
            // 
            panel1.BackColor = Color.Transparent;
            panel1.Controls.Add(insCoinLockScreenBtn);
            panel1.Controls.Add(label4);
            panel1.Controls.Add(label3);
            panel1.Controls.Add(label2);
            panel1.Controls.Add(label1);
            panel1.Controls.Add(button1);
            panel1.Location = new Point(529, 117);
            panel1.Name = "panel1";
            panel1.Size = new Size(390, 533);
            panel1.TabIndex = 2;
            // 
            // insCoinLockScreenBtn
            // 
            insCoinLockScreenBtn.Font = new Font("Visitor TT1 BRK", 28.2F, FontStyle.Bold, GraphicsUnit.Point, 0);
            insCoinLockScreenBtn.Location = new Point(3, 327);
            insCoinLockScreenBtn.Name = "insCoinLockScreenBtn";
            insCoinLockScreenBtn.Size = new Size(384, 74);
            insCoinLockScreenBtn.TabIndex = 5;
            insCoinLockScreenBtn.Text = "Insert Coin";
            insCoinLockScreenBtn.UseVisualStyleBackColor = true;
            insCoinLockScreenBtn.Click += button2_Click;
            // 
            // label4
            // 
            label4.AutoSize = true;
            label4.Font = new Font("Impact", 18F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label4.Location = new Point(147, 425);
            label4.Name = "label4";
            label4.Size = new Size(92, 37);
            label4.TabIndex = 4;
            label4.Text = "00:00";
            // 
            // label3
            // 
            label3.AutoSize = true;
            label3.Font = new Font("Impact", 10.2F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label3.Location = new Point(105, 404);
            label3.Name = "label3";
            label3.Size = new Size(175, 21);
            label3.TabIndex = 3;
            label3.Text = "PC WILL SHUTDOWN IN";
            // 
            // label2
            // 
            label2.AutoSize = true;
            label2.Font = new Font("Visitor TT1 BRK", 100.200005F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label2.ForeColor = Color.DarkTurquoise;
            label2.Location = new Point(211, 1);
            label2.Name = "label2";
            label2.Size = new Size(166, 152);
            label2.TabIndex = 2;
            label2.Text = "#";
            // 
            // label1
            // 
            label1.AutoSize = true;
            label1.Font = new Font("Visitor TT1 BRK", 72F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label1.ForeColor = Color.Lime;
            label1.Location = new Point(43, 13);
            label1.Name = "label1";
            label1.Size = new Size(191, 108);
            label1.TabIndex = 1;
            label1.Text = "PC";
            // 
            // Lockscreen
            // 
            AutoScaleDimensions = new SizeF(8F, 20F);
            AutoScaleMode = AutoScaleMode.Font;
            BackgroundImage = (Image)resources.GetObject("$this.BackgroundImage");
            ClientSize = new Size(1220, 657);
            Controls.Add(panel1);
            DoubleBuffered = true;
            Name = "Lockscreen";
            Text = "Lockscreen";
            WindowState = FormWindowState.Maximized;
            Load += Lockscreen_Load;
            Resize += Lockscreen_Resize;
            panel1.ResumeLayout(false);
            panel1.PerformLayout();
            ResumeLayout(false);
        }

        #endregion

        private Button button1;
        private Panel panel1;
        private Label label1;
        private Label label3;
        private Label label2;
        private Label label4;
        private Button insCoinLockScreenBtn;
    }
}
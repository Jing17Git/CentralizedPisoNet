namespace PisonetClientApp
{
    partial class Form2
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
            label1 = new Label();
            label2 = new Label();
            admPasswordTxt = new TextBox();
            sysUnlockBtn = new Button();
            SuspendLayout();
            // 
            // label1
            // 
            label1.AutoSize = true;
            label1.Font = new Font("Visitor TT1 BRK", 18F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label1.Location = new Point(120, 9);
            label1.Name = "label1";
            label1.Size = new Size(183, 27);
            label1.TabIndex = 0;
            label1.Text = "UNLOCK PC";
            // 
            // label2
            // 
            label2.AutoSize = true;
            label2.Font = new Font("Segoe UI", 12F, FontStyle.Regular, GraphicsUnit.Point, 0);
            label2.Location = new Point(12, 65);
            label2.Name = "label2";
            label2.Size = new Size(160, 28);
            label2.TabIndex = 1;
            label2.Text = "Admin Password:";
            // 
            // admPasswordTxt
            // 
            admPasswordTxt.Font = new Font("Segoe UI", 16.2F, FontStyle.Regular, GraphicsUnit.Point, 0);
            admPasswordTxt.Location = new Point(174, 55);
            admPasswordTxt.Name = "admPasswordTxt";
            admPasswordTxt.Size = new Size(240, 43);
            admPasswordTxt.TabIndex = 2;
            // 
            // sysUnlockBtn
            // 
            sysUnlockBtn.Font = new Font("Segoe UI Black", 13.8F, FontStyle.Bold, GraphicsUnit.Point, 0);
            sysUnlockBtn.Location = new Point(12, 104);
            sysUnlockBtn.Name = "sysUnlockBtn";
            sysUnlockBtn.Size = new Size(402, 63);
            sysUnlockBtn.TabIndex = 3;
            sysUnlockBtn.Text = "System Override!";
            sysUnlockBtn.UseVisualStyleBackColor = true;
            // 
            // Form2
            // 
            AutoScaleDimensions = new SizeF(8F, 20F);
            AutoScaleMode = AutoScaleMode.Font;
            ClientSize = new Size(426, 178);
            Controls.Add(sysUnlockBtn);
            Controls.Add(admPasswordTxt);
            Controls.Add(label2);
            Controls.Add(label1);
            FormBorderStyle = FormBorderStyle.None;
            Name = "Form2";
            StartPosition = FormStartPosition.CenterScreen;
            Text = "Form2";
            ResumeLayout(false);
            PerformLayout();
        }

        #endregion

        private Label label1;
        private Label label2;
        private TextBox admPasswordTxt;
        private Button sysUnlockBtn;
    }
}
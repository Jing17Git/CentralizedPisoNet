namespace PisonetClientApp
{
    partial class Rates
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
            label3 = new Label();
            label4 = new Label();
            btnClose = new Button();
            shopNameLabel = new Label();
            label5 = new Label();
            rate1Label = new Label();
            rate2Label = new Label();
            rate3Label = new Label();
            rate4Label = new Label();
            SuspendLayout();
            // 
            // label1
            // 
            label1.AutoSize = true;
            label1.Font = new Font("Visitor TT1 BRK", 16.2F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label1.Location = new Point(114, 40);
            label1.Name = "label1";
            label1.Size = new Size(102, 26);
            label1.TabIndex = 0;
            label1.Text = "RATES";
            // 
            // label2
            // 
            label2.AutoSize = true;
            label2.Font = new Font("Segoe UI", 13.8F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label2.Location = new Point(36, 106);
            label2.Name = "label2";
            label2.Size = new Size(81, 31);
            label2.TabIndex = 1;
            label2.Text = "Rate 1";
            // 
            // label3
            // 
            label3.AutoSize = true;
            label3.Font = new Font("Segoe UI", 13.8F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label3.Location = new Point(36, 161);
            label3.Name = "label3";
            label3.Size = new Size(81, 31);
            label3.TabIndex = 2;
            label3.Text = "Rate 2";
            // 
            // label4
            // 
            label4.AutoSize = true;
            label4.Font = new Font("Segoe UI", 13.8F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label4.Location = new Point(36, 216);
            label4.Name = "label4";
            label4.Size = new Size(81, 31);
            label4.TabIndex = 3;
            label4.Text = "Rate 3";
            // 
            // btnClose
            // 
            btnClose.Font = new Font("Visitor TT1 BRK", 16.2F, FontStyle.Bold, GraphicsUnit.Point, 0);
            btnClose.Location = new Point(12, 373);
            btnClose.Name = "btnClose";
            btnClose.Size = new Size(309, 51);
            btnClose.TabIndex = 4;
            btnClose.Text = "CLOSE";
            btnClose.UseVisualStyleBackColor = true;
            // 
            // shopNameLabel
            // 
            shopNameLabel.AutoSize = true;
            shopNameLabel.Font = new Font("Visitor TT1 BRK", 19.8000011F, FontStyle.Bold, GraphicsUnit.Point, 0);
            shopNameLabel.Location = new Point(64, 9);
            shopNameLabel.Name = "shopNameLabel";
            shopNameLabel.Size = new Size(203, 31);
            shopNameLabel.TabIndex = 5;
            shopNameLabel.Text = "#shopName";
            // 
            // label5
            // 
            label5.AutoSize = true;
            label5.Font = new Font("Segoe UI", 13.8F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label5.Location = new Point(36, 271);
            label5.Name = "label5";
            label5.Size = new Size(81, 31);
            label5.TabIndex = 6;
            label5.Text = "Rate 4";
            // 
            // rate1Label
            // 
            rate1Label.AutoSize = true;
            rate1Label.Location = new Point(164, 115);
            rate1Label.Name = "rate1Label";
            rate1Label.Size = new Size(52, 20);
            rate1Label.TabIndex = 7;
            rate1Label.Text = "#rate1";
            // 
            // rate2Label
            // 
            rate2Label.AutoSize = true;
            rate2Label.Location = new Point(164, 170);
            rate2Label.Name = "rate2Label";
            rate2Label.Size = new Size(52, 20);
            rate2Label.TabIndex = 8;
            rate2Label.Text = "#rate2";
            // 
            // rate3Label
            // 
            rate3Label.AutoSize = true;
            rate3Label.Location = new Point(164, 225);
            rate3Label.Name = "rate3Label";
            rate3Label.Size = new Size(52, 20);
            rate3Label.TabIndex = 9;
            rate3Label.Text = "#rate3";
            // 
            // rate4Label
            // 
            rate4Label.AutoSize = true;
            rate4Label.Location = new Point(164, 280);
            rate4Label.Name = "rate4Label";
            rate4Label.Size = new Size(52, 20);
            rate4Label.TabIndex = 10;
            rate4Label.Text = "#rate4";
            // 
            // Rates
            // 
            AutoScaleDimensions = new SizeF(8F, 20F);
            AutoScaleMode = AutoScaleMode.Font;
            ClientSize = new Size(333, 436);
            Controls.Add(rate4Label);
            Controls.Add(rate3Label);
            Controls.Add(rate2Label);
            Controls.Add(rate1Label);
            Controls.Add(label5);
            Controls.Add(shopNameLabel);
            Controls.Add(btnClose);
            Controls.Add(label4);
            Controls.Add(label3);
            Controls.Add(label2);
            Controls.Add(label1);
            FormBorderStyle = FormBorderStyle.None;
            Name = "Rates";
            StartPosition = FormStartPosition.CenterScreen;
            Text = "Rates";
            ResumeLayout(false);
            PerformLayout();
        }

        #endregion

        private Label label1;
        private Label label2;
        private Label label3;
        private Label label4;
        private Button btnClose;
        private Label shopNameLabel;
        private Label label5;
        private Label rate1Label;
        private Label rate2Label;
        private Label rate3Label;
        private Label rate4Label;
    }
}
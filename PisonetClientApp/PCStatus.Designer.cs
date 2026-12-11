namespace PisonetClientApp
{
    partial class PCStatusBig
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
            button1 = new Button();
            label2 = new Label();
            label3 = new Label();
            label4 = new Label();
            label5 = new Label();
            button2 = new Button();
            button3 = new Button();
            label6 = new Label();
            label7 = new Label();
            memberNameLabel = new Label();
            voucherCodeLabel = new Label();
            SuspendLayout();
            // 
            // label1
            // 
            label1.AutoSize = true;
            label1.Font = new Font("Visitor TT1 BRK", 22.2F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label1.Location = new Point(62, 11);
            label1.Name = "label1";
            label1.Size = new Size(268, 33);
            label1.TabIndex = 0;
            label1.Text = "PC # Status";
            // 
            // button1
            // 
            button1.Font = new Font("Impact", 13.8F, FontStyle.Bold, GraphicsUnit.Point, 0);
            button1.Location = new Point(3, 7);
            button1.Name = "button1";
            button1.Size = new Size(48, 43);
            button1.TabIndex = 1;
            button1.Text = "-";
            button1.UseVisualStyleBackColor = true;
            // 
            // label2
            // 
            label2.AutoSize = true;
            label2.Font = new Font("Segoe UI", 9F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label2.Location = new Point(38, 89);
            label2.Name = "label2";
            label2.Size = new Size(127, 20);
            label2.TabIndex = 2;
            label2.Text = "Remaining Time:";
            // 
            // label3
            // 
            label3.AutoSize = true;
            label3.Font = new Font("Segoe UI", 9F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label3.Location = new Point(92, 150);
            label3.Name = "label3";
            label3.Size = new Size(73, 20);
            label3.TabIndex = 3;
            label3.Text = "Member:";
            // 
            // label4
            // 
            label4.AutoSize = true;
            label4.Font = new Font("Segoe UI", 9F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label4.Location = new Point(106, 120);
            label4.Name = "label4";
            label4.Size = new Size(59, 20);
            label4.TabIndex = 4;
            label4.Text = "Credit: ";
            // 
            // label5
            // 
            label5.AutoSize = true;
            label5.Font = new Font("Segoe UI", 9F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label5.Location = new Point(94, 183);
            label5.Name = "label5";
            label5.Size = new Size(71, 20);
            label5.TabIndex = 5;
            label5.Text = "Voucher:";
            // 
            // button2
            // 
            button2.Font = new Font("Visitor TT1 BRK", 11.999999F, FontStyle.Bold, GraphicsUnit.Point, 0);
            button2.Location = new Point(12, 379);
            button2.Name = "button2";
            button2.Size = new Size(132, 32);
            button2.TabIndex = 6;
            button2.Text = "Close";
            button2.UseVisualStyleBackColor = true;
            // 
            // button3
            // 
            button3.Font = new Font("Visitor TT1 BRK", 11.999999F, FontStyle.Bold, GraphicsUnit.Point, 0);
            button3.Location = new Point(150, 382);
            button3.Name = "button3";
            button3.Size = new Size(180, 29);
            button3.TabIndex = 7;
            button3.Text = "Insert Coin";
            button3.UseVisualStyleBackColor = true;
            // 
            // label6
            // 
            label6.AutoSize = true;
            label6.Font = new Font("Segoe UI", 12F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label6.Location = new Point(171, 82);
            label6.Name = "label6";
            label6.Size = new Size(94, 28);
            label6.TabIndex = 8;
            label6.Text = "00:00:00";
            // 
            // label7
            // 
            label7.AutoSize = true;
            label7.Font = new Font("Segoe UI", 12F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label7.Location = new Point(171, 113);
            label7.Name = "label7";
            label7.Size = new Size(24, 28);
            label7.TabIndex = 9;
            label7.Text = "0";
            // 
            // memberNameLabel
            // 
            memberNameLabel.AutoSize = true;
            memberNameLabel.Location = new Point(171, 150);
            memberNameLabel.Name = "memberNameLabel";
            memberNameLabel.Size = new Size(114, 20);
            memberNameLabel.TabIndex = 10;
            memberNameLabel.Text = "#memberName";
            // 
            // voucherCodeLabel
            // 
            voucherCodeLabel.AutoSize = true;
            voucherCodeLabel.Location = new Point(171, 183);
            voucherCodeLabel.Name = "voucherCodeLabel";
            voucherCodeLabel.Size = new Size(105, 20);
            voucherCodeLabel.TabIndex = 11;
            voucherCodeLabel.Text = "#voucherCode";
            // 
            // PCStatusBig
            // 
            AutoScaleDimensions = new SizeF(8F, 20F);
            AutoScaleMode = AutoScaleMode.Font;
            ClientSize = new Size(342, 423);
            Controls.Add(voucherCodeLabel);
            Controls.Add(memberNameLabel);
            Controls.Add(label7);
            Controls.Add(label6);
            Controls.Add(button3);
            Controls.Add(button2);
            Controls.Add(label5);
            Controls.Add(label4);
            Controls.Add(label3);
            Controls.Add(label2);
            Controls.Add(button1);
            Controls.Add(label1);
            FormBorderStyle = FormBorderStyle.None;
            Name = "PCStatusBig";
            StartPosition = FormStartPosition.Manual;
            Text = "PCStatus";
            ResumeLayout(false);
            PerformLayout();


        }

        #endregion

        private Label label1;
        private Button button1;
        private Label label2;
        private Label label3;
        private Label label4;
        private Label label5;
        private Button button2;
        private Button button3;
        private Label label6;
        private Label label7;
        private Label memberNameLabel;
        private Label voucherCodeLabel;
    }
}
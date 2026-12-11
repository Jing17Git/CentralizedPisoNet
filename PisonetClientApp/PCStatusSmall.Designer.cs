namespace PisonetClientApp
{
    partial class PCStatusSmall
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
            remainingTimeLabel = new Label();
            button2 = new Button();
            SuspendLayout();
            // 
            // label1
            // 
            label1.AutoSize = true;
            label1.Font = new Font("Visitor TT1 BRK", 11.999999F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label1.Location = new Point(60, 9);
            label1.Name = "label1";
            label1.Size = new Size(171, 18);
            label1.TabIndex = 0;
            label1.Text = "Remaining Time:";
            // 
            // button1
            // 
            button1.Font = new Font("Impact", 13.8F, FontStyle.Regular, GraphicsUnit.Point, 0);
            button1.Location = new Point(8, 9);
            button1.Name = "button1";
            button1.Size = new Size(49, 36);
            button1.TabIndex = 1;
            button1.Text = "<>";
            button1.UseVisualStyleBackColor = true;
            // 
            // remainingTimeLabel
            // 
            remainingTimeLabel.AutoSize = true;
            remainingTimeLabel.Font = new Font("Segoe UI", 18F, FontStyle.Bold, GraphicsUnit.Point, 0);
            remainingTimeLabel.Location = new Point(60, 27);
            remainingTimeLabel.Name = "remainingTimeLabel";
            remainingTimeLabel.Size = new Size(136, 41);
            remainingTimeLabel.TabIndex = 2;
            remainingTimeLabel.Text = "00:00:00";
            // 
            // button2
            // 
            button2.Font = new Font("Visitor TT1 BRK", 8F, FontStyle.Bold, GraphicsUnit.Point, 0);
            button2.Location = new Point(202, 9);
            button2.Name = "button2";
            button2.Size = new Size(90, 59);
            button2.TabIndex = 3;
            button2.Text = "Insert\r\nCoin";
            button2.UseVisualStyleBackColor = true;
            // 
            // PCStatusSmall
            // 
            AutoScaleDimensions = new SizeF(8F, 20F);
            AutoScaleMode = AutoScaleMode.Font;
            ClientSize = new Size(300, 71);
            Controls.Add(button2);
            Controls.Add(remainingTimeLabel);
            Controls.Add(button1);
            Controls.Add(label1);
            FormBorderStyle = FormBorderStyle.None;
            Name = "PCStatusSmall";
            Text = "PCStatusSmall";
            ResumeLayout(false);
            PerformLayout();


        }

        #endregion

        private Label label1;
        private Button button1;
        private Label remainingTimeLabel;
        private Button button2;
    }
}
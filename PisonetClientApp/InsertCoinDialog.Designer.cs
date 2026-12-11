namespace PisonetClientApp
{
    partial class InsertCoinDialog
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
            insCoinBtnDone = new Button();
            insCoinBtnCancel = new Button();
            insCoinLabel = new Label();
            btnAddCoin = new Button();
            SuspendLayout();
            // 
            // label1
            // 
            label1.AutoSize = true;
            label1.Font = new Font("Visitor TT1 BRK", 25.8F, FontStyle.Bold, GraphicsUnit.Point, 0);
            label1.Location = new Point(80, 18);
            label1.Name = "label1";
            label1.Size = new Size(361, 39);
            label1.TabIndex = 0;
            label1.Text = "Coin Inserted:";
            // 
            // insCoinBtnDone
            // 
            insCoinBtnDone.Location = new Point(285, 230);
            insCoinBtnDone.Name = "insCoinBtnDone";
            insCoinBtnDone.Size = new Size(187, 60);
            insCoinBtnDone.TabIndex = 1;
            insCoinBtnDone.Text = "DONE";
            insCoinBtnDone.UseVisualStyleBackColor = true;
            // 
            // insCoinBtnCancel
            // 
            insCoinBtnCancel.Location = new Point(41, 230);
            insCoinBtnCancel.Name = "insCoinBtnCancel";
            insCoinBtnCancel.Size = new Size(187, 60);
            insCoinBtnCancel.TabIndex = 2;
            insCoinBtnCancel.Text = "CANCEL";
            insCoinBtnCancel.UseVisualStyleBackColor = true;
            // 
            // insCoinLabel
            // 
            insCoinLabel.AutoSize = true;
            insCoinLabel.Font = new Font("Franklin Gothic Medium", 48F, FontStyle.Bold, GraphicsUnit.Point, 0);
            insCoinLabel.Location = new Point(216, 88);
            insCoinLabel.Name = "insCoinLabel";
            insCoinLabel.Size = new Size(91, 101);
            insCoinLabel.TabIndex = 3;
            insCoinLabel.Text = "0";
            // 
            // btnAddCoin
            // 
            btnAddCoin.BackColor = Color.LimeGreen;
            btnAddCoin.Font = new Font("Segoe UI", 18F, FontStyle.Bold, GraphicsUnit.Point, 0);
            btnAddCoin.Location = new Point(41, 150);
            btnAddCoin.Name = "btnAddCoin";
            btnAddCoin.Size = new Size(431, 60);
            btnAddCoin.TabIndex = 4;
            btnAddCoin.Text = "➕ ADD COIN";
            btnAddCoin.UseVisualStyleBackColor = false;
            btnAddCoin.Visible = false;
            // 
            // InsertCoinDialog
            // 
            AutoScaleDimensions = new SizeF(8F, 20F);
            AutoScaleMode = AutoScaleMode.Font;
            ClientSize = new Size(520, 314);
            ControlBox = false;
            Controls.Add(btnAddCoin);
            Controls.Add(insCoinLabel);
            Controls.Add(insCoinBtnCancel);
            Controls.Add(insCoinBtnDone);
            Controls.Add(label1);
            FormBorderStyle = FormBorderStyle.FixedDialog;
            Name = "InsertCoinDialog";
            StartPosition = FormStartPosition.CenterScreen;
            Text = "Waiting for coins - Insert coin into slot";
            ResumeLayout(false);
            PerformLayout();
        }

        #endregion

        private Label label1;
        private Button insCoinBtnDone;
        private Button insCoinBtnCancel;
        private Label insCoinLabel;
        private Button btnAddCoin;
    }
}
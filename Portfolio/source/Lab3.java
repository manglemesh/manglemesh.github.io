//Lab 3 By Robert Hamilton

import java.awt.Color;
import java.awt.Dimension;
import java.awt.GridLayout;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.util.Arrays;
import javax.swing.BorderFactory;
import javax.swing.JButton;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.JTextField;
import javax.swing.border.Border;

public class Lab3 {

	//Odd or even value
	private String OddEven = "";
	//Default physical size of input fields
    private Integer InputSize = 5;
	//The number of integers to be input
	public static Integer NumCount = 5;
    //Default spacing between dialog elements
    private Integer HorGap = 4;
    private Integer VerGap = 2;
	//Dialog components
    private JFrame mainFrame;
    private JPanel mainPanel;
    private JPanel spacePanelL;
    private JPanel spacePanelR;
    private JPanel subPanel;
    private JPanel entryPanel;
    private JPanel resultPanel;
    private JPanel oePanel;
    private JPanel paramPanel;
    private JLabel insLabel = new JLabel(" Please enter " + NumCount + " integers:");
    private JLabel inCountLabel = new JLabel(" Change input count:");
    private JLabel TheResult = new JLabel(" Click \"OK\" to display the results.");
    private String dialogTitle = "Lab 3 - Robert Hamilton";

    public Lab3(Integer NumInputs) {
    	JTextField chgCount = new JTextField(InputSize);
    	chgCount.setText(Integer.toString(NumCount));
    	
    	//Info Header
    	System.out.println(dialogTitle);
    	
    	//The input fields
        entryPanel = new JPanel(new GridLayout(1,NumCount,HorGap,VerGap));
		JTextField[] InputFields = new JTextField[NumCount];
    	for (int i = 0; i < (NumCount); i++) {
    		InputFields[i] = new JTextField(InputSize);
    		entryPanel.add(InputFields[i]);
    	}
    	
    	//Instructions & input count
        paramPanel = new JPanel(new GridLayout(1,3,HorGap,VerGap));
        paramPanel.add(insLabel);
        paramPanel.add(inCountLabel);
        paramPanel.add(chgCount);

    	//The results field
        resultPanel = new JPanel(new GridLayout(1,2,HorGap,VerGap));
        resultPanel.add(TheResult);
        
    	//The odd / even results
        oePanel = new JPanel(new GridLayout(1,NumCount,HorGap,VerGap));
		JLabel[] OEFields = new JLabel[NumCount];
    	for (int i = 0; i < (NumCount); i++) {
    		OEFields[i] = new JLabel("");
    		oePanel.add(OEFields[i]);
    	}
    	
        //The instructions, entry & results
        subPanel = new JPanel(new GridLayout(4,1,HorGap,VerGap));
        subPanel.add(paramPanel);
        subPanel.add(entryPanel);
        subPanel.add(oePanel);
        subPanel.add(resultPanel);
        
        //Spacers
        spacePanelL = new JPanel(new GridLayout(1,1,(HorGap + 2),VerGap));
        spacePanelR = new JPanel(new GridLayout(1,1,(HorGap - 6),VerGap));
        
        //The main contents panel to contain all the sub-pannels
        mainPanel = new JPanel();//(new GridLayout(1,3,HorGap,VerGap));
        mainPanel.add(spacePanelL, "West");
        mainPanel.add(subPanel);
        mainPanel.add(spacePanelR, "East");
        
        //The main frame of the dialog
        mainFrame = new JFrame();
        mainFrame.setTitle(dialogTitle);
        mainFrame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        mainFrame.add(mainPanel, "Center");
        mainFrame.add(buttonOK(InputFields, OEFields, chgCount), "South");
        mainFrame.pack();
        mainFrame.setLocationRelativeTo(null);
        mainFrame.setVisible(true);
        
        //For Layout visualization
        /*
    	Border cellBorder = BorderFactory.createLineBorder(Color.BLACK, 1); // 1-pixel black line border
        entryPanel.setBorder(cellBorder);
        resultPanel.setBorder(cellBorder);
        subPanel.setBorder(cellBorder);
        spacePanelL.setBorder(cellBorder);
        spacePanelR.setBorder(cellBorder);
        mainPanel.setBorder(cellBorder);
        */
    }

    //Create watched button
    private JPanel buttonOK(JTextField[] TheInput, JLabel[] OELabelField, JTextField newCount) {
        JButton calcResult = new JButton("OK");
        calcResult.addActionListener(new ActionListener() {
        	
            
            @Override
            public void actionPerformed(ActionEvent e) {
            	try {
            	if (NumCount != Integer.parseInt(newCount.getText())) {
            		NumCount = Integer.parseInt(newCount.getText());
                    mainFrame.setVisible(false);
                    mainFrame.dispose();
                    new Lab3(NumCount);
            	}
            	else{
              	Integer[] EnteredNumbers = new Integer[NumCount];
              	String[] OENumbers = new String[NumCount];
                        String CurValue = "";
                        for (int i = 0; i < (NumCount); i++) {
                        	CurValue = TheInput[i].getText();
                        	EnteredNumbers[i] = Integer.parseInt(CurValue);
                        	if ((EnteredNumbers[i] % 2) == 0) {
                        		OddEven = " is even.";
                        	} else {
                        		OddEven = " is odd.";
                        	}
                        	OENumbers[i] = OddEven;
                        	System.out.println("Entry " + (i + 1) + ": " + CurValue + OddEven);
                         }
        				//Calculate the smallest and largest number
                        TheResult.setText(CalculateResults(EnteredNumbers));
                        UpdateOE(OENumbers, OELabelField);
                        UpdateDialog();
            }
                } catch (NumberFormatException n) {
                	System.out.println("Invalid input. Please enter integers only. ");
                    TheResult.setText(" Invalid input. Please enter integers only. ");
                    UpdateDialog();
                }
        	};
        });
        JPanel buttonRow = new JPanel();
        buttonRow.add(calcResult, "West");
        return buttonRow;
    }

    //Calculate the results
    private String CalculateResults(Integer[] TheNumbers) {
        Arrays.sort(TheNumbers);
    	System.out.println("The smallest number is: " + TheNumbers[0] + "\nThe largest number is: " + TheNumbers[NumCount-1]);
    	return (" The smallest number is: " + TheNumbers[0] + "\n The largest number is: " + TheNumbers[NumCount-1]);
    }
    
    //Update odd / even labels
    private void UpdateOE(String[] TheOELabel, JLabel[] TheOEField) {
        for (int i = 0; i < (NumCount); i++) {
        	TheOEField[i].setText(TheOELabel[i]);
        }
    }

    //Update dialog
    private void UpdateDialog() {
            mainPanel.validate();
            mainPanel.revalidate();
            mainPanel.repaint();
            mainFrame.pack();
    }

    public static void main(String[] args) {
        new Lab3(NumCount);
    }
}

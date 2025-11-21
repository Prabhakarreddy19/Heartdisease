#!/usr/bin/env python3
"""
PDF Report Generation for Medical ML Platform
Generates detailed medical reports from prediction data
"""

from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib.colors import HexColor, black, blue, red, green
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, PageBreak
from reportlab.platypus.frames import Frame
from reportlab.platypus.doctemplate import PageTemplate, BaseDocTemplate
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT, TA_JUSTIFY
from datetime import datetime, timedelta
import matplotlib.pyplot as plt
import matplotlib.dates as mdates
from io import BytesIO
import os
import base64
import numpy as np

class MedicalReportGenerator:
    def __init__(self):
        self.styles = getSampleStyleSheet()
        self.setup_custom_styles()
    
    def setup_custom_styles(self):
        """Setup custom styles for the medical report"""
        # Title style
        self.styles.add(ParagraphStyle(
            name='CustomTitle',
            parent=self.styles['Title'],
            fontSize=24,
            textColor=HexColor('#1e40af'),
            alignment=TA_CENTER,
            spaceAfter=30
        ))
        
        # Subtitle style
        self.styles.add(ParagraphStyle(
            name='CustomSubtitle',
            parent=self.styles['Normal'],
            fontSize=14,
            textColor=HexColor('#374151'),
            alignment=TA_CENTER,
            spaceAfter=20
        ))
        
        # Section header style
        self.styles.add(ParagraphStyle(
            name='SectionHeader',
            parent=self.styles['Heading2'],
            fontSize=16,
            textColor=HexColor('#1f2937'),
            spaceAfter=12,
            spaceBefore=20
        ))
        
        # Risk level styles
        self.styles.add(ParagraphStyle(
            name='HighRisk',
            parent=self.styles['Normal'],
            fontSize=12,
            textColor=HexColor('#dc2626'),
            alignment=TA_CENTER
        ))
        
        self.styles.add(ParagraphStyle(
            name='MediumRisk',
            parent=self.styles['Normal'],
            fontSize=12,
            textColor=HexColor('#ea580c'),
            alignment=TA_CENTER
        ))
        
        self.styles.add(ParagraphStyle(
            name='LowRisk',
            parent=self.styles['Normal'],
            fontSize=12,
            textColor=HexColor('#16a34a'),
            alignment=TA_CENTER
        ))

    def create_chart(self, chart_type="risk_distribution"):
        """Create charts for the report"""
        fig, ax = plt.subplots(figsize=(8, 5))
        
        if chart_type == "risk_distribution":
            # Sample risk distribution data
            labels = ['Low Risk', 'Medium Risk', 'High Risk']
            sizes = [60, 25, 15]
            colors = ['#16a34a', '#ea580c', '#dc2626']
            
            ax.pie(sizes, labels=labels, colors=colors, autopct='%1.1f%%', startangle=90)
            ax.set_title('Risk Level Distribution', fontsize=14, fontweight='bold')
            
        elif chart_type == "confidence_trend":
            # Sample confidence trend data
            dates = [datetime.now() - timedelta(days=x) for x in range(30, 0, -1)]
            confidence_scores = np.random.uniform(0.6, 0.95, 30)
            
            ax.plot(dates, confidence_scores, color='#1e40af', linewidth=2, marker='o', markersize=4)
            ax.set_title('Model Confidence Trend (30 days)', fontsize=14, fontweight='bold')
            ax.set_ylabel('Confidence Score')
            ax.set_xlabel('Date')
            ax.grid(True, alpha=0.3)
            
            # Format x-axis dates
            ax.xaxis.set_major_formatter(mdates.DateFormatter('%m/%d'))
            ax.xaxis.set_major_locator(mdates.DayLocator(interval=5))
            plt.setp(ax.xaxis.get_majorticklabels(), rotation=45)
        
        # Save chart to BytesIO
        chart_buffer = BytesIO()
        plt.tight_layout()
        plt.savefig(chart_buffer, format='PNG', dpi=150, bbox_inches='tight')
        chart_buffer.seek(0)
        plt.close()
        
        return chart_buffer

    def generate_patient_report(self, prediction_data, options=None):
        """Generate a comprehensive patient report"""
        if options is None:
            options = {
                "include_charts": True,
                "include_recommendations": True,
                "include_history": False,
                "custom_notes": ""
            }
        
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=1*inch)
        story = []
        
        # Header
        story.append(Paragraph("Medical AI Prediction Report", self.styles['CustomTitle']))
        story.append(Paragraph(f"Generated on {datetime.now().strftime('%B %d, %Y at %I:%M %p')}", self.styles['CustomSubtitle']))
        story.append(Spacer(1, 20))
        
        # Patient Information Section
        story.append(Paragraph("Patient Information", self.styles['SectionHeader']))
        patient_data = [
            ['Patient Name:', prediction_data.get('patient_name', 'N/A')],
            ['Prediction ID:', prediction_data.get('id', 'N/A')],
            ['Test Date:', datetime.fromisoformat(prediction_data.get('date', datetime.now().isoformat()).replace('Z', '+00:00')).strftime('%B %d, %Y')],
            ['Condition Tested:', prediction_data.get('type', 'N/A')],
        ]
        
        patient_table = Table(patient_data, colWidths=[2*inch, 3*inch])
        patient_table.setStyle(TableStyle([
            ('FONTNAME', (0, 0), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 11),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('GRID', (0, 0), (-1, -1), 0.5, black),
            ('BACKGROUND', (0, 0), (0, -1), HexColor('#f3f4f6')),
        ]))
        story.append(patient_table)
        story.append(Spacer(1, 20))
        
        # Prediction Results Section
        story.append(Paragraph("Prediction Results", self.styles['SectionHeader']))
        
        risk_level = prediction_data.get('risk_level', 'Unknown')
        probability = prediction_data.get('probability', 0)
        
        # Risk level styling
        if risk_level == 'High':
            risk_style = self.styles['HighRisk']
        elif risk_level == 'Medium':
            risk_style = self.styles['MediumRisk']
        else:
            risk_style = self.styles['LowRisk']
        
        story.append(Paragraph(f"<b>Risk Level: {risk_level}</b>", risk_style))
        story.append(Paragraph(f"<b>Confidence Score: {probability:.1%}</b>", self.styles['Normal']))
        story.append(Spacer(1, 15))
        
        # Symptoms Section
        if 'symptoms' in prediction_data and prediction_data['symptoms']:
            story.append(Paragraph("Reported Symptoms", self.styles['SectionHeader']))
            symptoms_text = "<br/>".join([f"• {symptom}" for symptom in prediction_data['symptoms']])
            story.append(Paragraph(symptoms_text, self.styles['Normal']))
            story.append(Spacer(1, 15))
        
        # Recommendations Section
        if options.get("include_recommendations") and 'recommendations' in prediction_data:
            story.append(Paragraph("Medical Recommendations", self.styles['SectionHeader']))
            recommendations_text = "<br/>".join([f"• {rec}" for rec in prediction_data['recommendations']])
            story.append(Paragraph(recommendations_text, self.styles['Normal']))
            story.append(Spacer(1, 15))
        
        # Charts Section
        if options.get("include_charts"):
            story.append(Paragraph("Data Visualization", self.styles['SectionHeader']))
            
            # Risk distribution chart
            risk_chart = self.create_chart("risk_distribution")
            story.append(Image(risk_chart, width=5*inch, height=3*inch))
            story.append(Spacer(1, 10))
            
            # Confidence trend chart
            confidence_chart = self.create_chart("confidence_trend")
            story.append(Image(confidence_chart, width=5*inch, height=3*inch))
            story.append(Spacer(1, 15))
        
        # Custom Notes Section
        if options.get("custom_notes"):
            story.append(Paragraph("Additional Notes", self.styles['SectionHeader']))
            story.append(Paragraph(options["custom_notes"], self.styles['Normal']))
            story.append(Spacer(1, 15))
        
        # Disclaimer
        story.append(Paragraph("Medical Disclaimer", self.styles['SectionHeader']))
        disclaimer_text = """
        This report is generated by an AI prediction model and should be used for informational purposes only. 
        The results should not replace professional medical advice, diagnosis, or treatment. Always seek the 
        advice of qualified health providers with any questions regarding medical conditions. The accuracy of 
        AI predictions may vary and should be validated by healthcare professionals.
        """
        story.append(Paragraph(disclaimer_text, self.styles['Normal']))
        
        # Footer
        story.append(Spacer(1, 30))
        footer_text = f"<i>Generated by Medical AI Platform • {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</i>"
        story.append(Paragraph(footer_text, self.styles['Normal']))
        
        # Build PDF
        doc.build(story)
        buffer.seek(0)
        return buffer

    def generate_analytics_report(self, analytics_data=None):
        """Generate a comprehensive analytics report"""
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=1*inch)
        story = []
        
        # Header
        story.append(Paragraph("Medical AI Platform Analytics Report", self.styles['CustomTitle']))
        story.append(Paragraph(f"Report Period: {datetime.now().strftime('%B %Y')}", self.styles['CustomSubtitle']))
        story.append(Spacer(1, 30))
        
        # Summary Statistics
        story.append(Paragraph("Platform Statistics", self.styles['SectionHeader']))
        
        # Sample analytics data
        stats_data = [
            ['Total Predictions:', '1,247'],
            ['Heart Disease Tests:', '687'],
            ['Pneumonia Tests:', '560'],
            ['High Risk Cases:', '89'],
            ['Average Confidence:', '87.3%'],
            ['Model Accuracy:', '91.2%'],
        ]
        
        stats_table = Table(stats_data, colWidths=[2.5*inch, 2*inch])
        stats_table.setStyle(TableStyle([
            ('FONTNAME', (0, 0), (-1, -1), 'Helvetica'),
            ('FONTSIZE', (0, 0), (-1, -1), 12),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('ALIGN', (0, 0), (0, -1), 'LEFT'),
            ('ALIGN', (1, 0), (1, -1), 'RIGHT'),
            ('GRID', (0, 0), (-1, -1), 1, black),
            ('BACKGROUND', (0, 0), (-1, 0), HexColor('#e5e7eb')),
        ]))
        story.append(stats_table)
        story.append(Spacer(1, 30))
        
        # Charts
        story.append(Paragraph("Data Visualizations", self.styles['SectionHeader']))
        
        # Risk distribution chart
        risk_chart = self.create_chart("risk_distribution")
        story.append(Image(risk_chart, width=6*inch, height=4*inch))
        story.append(Spacer(1, 20))
        
        # Confidence trend chart  
        confidence_chart = self.create_chart("confidence_trend")
        story.append(Image(confidence_chart, width=6*inch, height=4*inch))
        
        # Build PDF
        doc.build(story)
        buffer.seek(0)
        return buffer

def generate_test_report():
    """Generate a sample test report for demonstration"""
    generator = MedicalReportGenerator()
    
    # Sample prediction data
    test_data = {
        "id": "PRED001",
        "patient_name": "John Doe",
        "type": "Heart Disease",
        "risk_level": "High", 
        "probability": 0.87,
        "date": "2024-12-15T10:30:00Z",
        "symptoms": ["Chest Pain", "Shortness of Breath", "High Blood Pressure"],
        "recommendations": [
            "Schedule immediate cardiology consultation",
            "Consider stress testing and echocardiogram", 
            "Monitor blood pressure regularly",
            "Adopt heart-healthy lifestyle changes"
        ]
    }
    
    options = {
        "include_charts": True,
        "include_recommendations": True,
        "include_history": False,
        "custom_notes": "Patient shows elevated risk factors. Follow-up recommended within 1 week."
    }
    
    return generator.generate_patient_report(test_data, options)

if __name__ == "__main__":
    # Generate test PDF
    pdf_buffer = generate_test_report()
    with open("test_medical_report.pdf", "wb") as f:
        f.write(pdf_buffer.getvalue())
    print("Test medical report generated: test_medical_report.pdf")

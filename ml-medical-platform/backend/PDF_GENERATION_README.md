# PDF Generation API Documentation

## Overview
The Medical ML Platform now includes comprehensive PDF report generation capabilities for both individual patient reports and analytics summaries.

## Features

### 📋 Patient Reports
- **Comprehensive medical reports** with prediction results
- **Risk level assessments** with color-coded styling
- **Visual charts** showing risk distributions and trends
- **Symptom documentation** and medical recommendations
- **Custom notes** section for healthcare providers
- **Professional medical disclaimer**

### 📊 Analytics Reports
- **Platform statistics** and performance metrics
- **Risk distribution charts** across all predictions
- **Confidence trend analysis** over time periods
- **Summary tables** with key performance indicators

### 🎨 Design Features
- **Professional medical styling** with color-coded risk levels
- **Charts and graphs** using matplotlib for data visualization
- **Structured layout** with clear sections and headers
- **Responsive tables** with proper formatting
- **Medical disclaimer** for compliance

## API Endpoints

### 1. Generate Test Report
```http
GET /api/generate-pdf/test
```
**Description**: Generates a sample PDF report for testing purposes.

**Response**: PDF file download

**Example**:
```bash
curl -X GET "http://localhost:8000/api/generate-pdf/test" \
  -H "accept: application/pdf" \
  -o "test_report.pdf"
```

### 2. Generate Analytics Report
```http
GET /api/generate-pdf/analytics
```
**Description**: Generates a comprehensive analytics summary report.

**Response**: PDF file download

**Example**:
```bash
curl -X GET "http://localhost:8000/api/generate-pdf/analytics" \
  -H "accept: application/pdf" \
  -o "analytics_report.pdf"
```

### 3. Generate Custom Patient Report
```http
POST /api/generate-pdf
```
**Description**: Generates a custom patient report based on provided prediction data.

**Request Body**:
```json
{
  "prediction_id": "string",
  "report_type": "patient|analytics",
  "include_charts": true,
  "include_recommendations": true,
  "include_history": false,
  "custom_notes": "string",
  "patient_data": {
    "id": "string",
    "patientName": "string",
    "type": "Heart Disease|Pneumonia",
    "riskLevel": "High|Medium|Low",
    "probability": 0.87,
    "date": "2024-12-15T10:30:00Z",
    "symptoms": ["symptom1", "symptom2"],
    "recommendations": ["recommendation1", "recommendation2"]
  }
}
```

**Response**: PDF file download

**Example**:
```bash
curl -X POST "http://localhost:8000/api/generate-pdf" \
  -H "Content-Type: application/json" \
  -d '{
    "prediction_id": "PRED001",
    "report_type": "patient",
    "include_charts": true,
    "include_recommendations": true,
    "custom_notes": "Follow-up required",
    "patient_data": {
      "patientName": "John Doe",
      "type": "Heart Disease",
      "riskLevel": "High",
      "probability": 0.87,
      "symptoms": ["Chest Pain", "Shortness of Breath"],
      "recommendations": ["Immediate consultation", "ECG test"]
    }
  }' \
  -o "patient_report.pdf"
```

## Frontend Integration

The PDF generation integrates seamlessly with the existing frontend at `/dashboard/pdf-generation`. Users can:

1. **Select predictions** from their history
2. **Customize report options** (charts, recommendations, notes)
3. **Generate and download** PDF reports instantly
4. **View report history** and manage generated files

## Technical Implementation

### Dependencies
- **ReportLab**: Professional PDF generation library
- **Matplotlib**: Chart and graph generation
- **FastAPI**: Streaming response for file downloads
- **NumPy**: Data processing for visualizations

### File Structure
```
backend/
├── pdf_generator.py          # Core PDF generation logic
├── main.py                   # API endpoints
├── test_pdf_generation.py    # Python test script
├── test_pdf_curl.sh         # cURL test script
└── requirements.txt         # Updated dependencies
```

### Report Sections
1. **Header**: Title, generation date, platform branding
2. **Patient Information**: Demographics and test details
3. **Prediction Results**: Risk level and confidence scores
4. **Symptoms**: Documented patient symptoms
5. **Recommendations**: Medical advice and next steps
6. **Visualizations**: Charts and trend analysis
7. **Custom Notes**: Healthcare provider notes
8. **Disclaimer**: Medical and legal compliance

## Testing

### Python Testing
```bash
python3 test_pdf_generation.py
```

### cURL Testing
```bash
./test_pdf_curl.sh
```

### Manual Testing
Visit `http://localhost:8000/docs` to test the API interactively using FastAPI's built-in documentation.

## Generated Files

All PDF reports include:
- ✅ **Professional medical formatting**
- ✅ **Color-coded risk levels** (High=Red, Medium=Orange, Low=Green)
- ✅ **Data visualization charts**
- ✅ **Comprehensive patient data**
- ✅ **Medical recommendations**
- ✅ **Legal disclaimers**
- ✅ **Timestamped generation info**

## File Sizes
- **Patient Reports**: ~150-160 KB
- **Analytics Reports**: ~140-150 KB
- **Test Reports**: ~160 KB

## Status: ✅ FULLY OPERATIONAL

The PDF generation system is now fully integrated and working with:
- ✅ Multiple report types
- ✅ Customizable options
- ✅ Professional styling
- ✅ Chart generation
- ✅ API endpoints tested
- ✅ Frontend integration ready

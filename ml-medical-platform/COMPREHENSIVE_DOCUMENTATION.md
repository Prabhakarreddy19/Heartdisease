# Medical ML Platform - Comprehensive Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Frontend Documentation](#frontend-documentation)
3. [Backend Documentation](#backend-documentation)
4. [API Documentation](#api-documentation)
5. [Architecture & Data Flow](#architecture--data-flow)
6. [Development Guide](#development-guide)
7. [Deployment Guide](#deployment-guide)

---

## Project Overview

The Medical ML Platform is a comprehensive healthcare application that provides AI-powered predictions for heart disease and pneumonia. The platform combines machine learning models with professional PDF report generation, offering healthcare professionals and patients detailed analysis and recommendations.

### Key Features
- **Heart Disease Prediction**: ML-based cardiovascular risk assessment
- **Pneumonia Prediction**: Respiratory condition detection using patient symptoms
- **PDF Report Generation**: Professional medical reports with charts and recommendations
- **Analytics Dashboard**: Platform statistics and performance metrics
- **User Management**: Authentication and profile management
- **Responsive Design**: Works on desktop, tablet, and mobile devices

### Technology Stack
- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: FastAPI, Python 3.12, scikit-learn
- **Database**: File-based model storage (pickle)
- **PDF Generation**: ReportLab, Matplotlib
- **Deployment**: Docker-ready, cloud-compatible

---

## Frontend Documentation

### Architecture Overview
The frontend follows Next.js App Router architecture with TypeScript for type safety. It uses a component-based design system built on Radix UI and styled with Tailwind CSS.

### Directory Structure
```
app/
├── layout.tsx                 # Root layout with providers
├── page.tsx                   # Landing page
├── globals.css               # Global styles and Tailwind imports
├── api/                      # API route handlers
│   ├── generate-pdf/         # PDF generation endpoints
│   ├── predict/              # ML prediction endpoints
│   ├── users/                # User management
│   └── data/                 # Data management
├── dashboard/                # Dashboard pages
│   ├── layout.tsx            # Dashboard layout with sidebar
│   ├── page.tsx              # Dashboard home
│   ├── heart-disease/        # Heart disease prediction
│   ├── pneumonia/            # Pneumonia prediction
│   ├── pdf-generation/       # PDF management
│   ├── analytics/            # Analytics and reports
│   ├── users/                # User management
│   ├── profile/              # User profile
│   └── settings/             # Application settings
├── login/                    # Authentication pages
├── signup/
└── forgot-password/

components/
├── dashboard-header.tsx      # Page headers with breadcrumbs
├── dashboard-sidebar.tsx     # Navigation sidebar
├── prediction-history.tsx   # Prediction history component
├── theme-provider.tsx       # Dark/light theme support
├── theme-toggle.tsx         # Theme switcher
└── ui/                      # Reusable UI components
    ├── button.tsx           # Button component
    ├── card.tsx             # Card component
    ├── form.tsx             # Form components
    ├── input.tsx            # Input fields
    ├── select.tsx           # Dropdown selects
    └── ... (40+ components)
```

### Key Frontend Components

#### 1. Dashboard Layout (`app/dashboard/layout.tsx`)
```tsx
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar />
      <main className="lg:pl-72">
        {children}
      </main>
    </div>
  )
}
```

#### 2. Heart Disease Prediction (`app/dashboard/heart-disease/page.tsx`)
**Features**:
- Form validation using React Hook Form + Zod
- Real-time prediction results
- PDF report generation
- Risk level visualization
- Recommendation display

**Key Functions**:
```tsx
const handleSubmit = async (data: HeartDiseaseFormData) => {
  // Form data validation and submission
  // API call to backend prediction endpoint
  // Result display with risk assessment
}

const generatePDFReport = async () => {
  // PDF generation request
  // File download handling
}
```

#### 3. UI Component System
Built on **Radix UI** primitives with **Tailwind CSS** styling:

- **Accessible**: ARIA compliant, keyboard navigation
- **Themeable**: Dark/light mode support
- **Responsive**: Mobile-first design
- **Type-safe**: Full TypeScript support

**Example Component**:
```tsx
// components/ui/button.tsx
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
```

#### 4. Form Handling & Validation
Uses **React Hook Form** with **Zod** schemas:

```tsx
const formSchema = z.object({
  age: z.number().min(1).max(120),
  sex: z.enum(["M", "F"]),
  chestPainType: z.string().min(1),
  // ... other fields
})

const form = useForm<z.infer<typeof formSchema>>({
  resolver: zodResolver(formSchema),
  defaultValues: {
    age: "",
    sex: "",
    // ...
  },
})
```

#### 5. State Management
Uses React's built-in state management:
- `useState` for component state
- `useEffect` for side effects
- Context API for theme management
- Form state handled by React Hook Form

### Styling & Design System

#### Tailwind CSS Configuration
```javascript
// tailwind.config.js
module.exports = {
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: 'hsl(var(--primary))',
        secondary: 'hsl(var(--secondary))',
        // ... custom color palette
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
```

#### Design Tokens
- **Colors**: Semantic color system with dark/light variants
- **Typography**: System font stack with custom scales
- **Spacing**: Consistent spacing scale (4px base unit)
- **Animations**: Smooth transitions and micro-interactions

### Performance Optimizations
- **Next.js Features**: SSR, static generation, image optimization
- **Code Splitting**: Automatic route-based splitting
- **Lazy Loading**: Dynamic imports for heavy components
- **Bundle Analysis**: Webpack bundle analyzer integration

---

## Backend Documentation

### Architecture Overview
The backend is built with FastAPI, providing high-performance REST API endpoints. It uses scikit-learn for machine learning models and ReportLab for PDF generation.

### Directory Structure
```
backend/
├── main.py                   # FastAPI application and routes
├── pdf_generator.py          # PDF report generation
├── predict.py               # ML prediction utilities
├── requirements.txt         # Python dependencies
├── model.pkl                # Pneumonia prediction model
├── heart_disease_model.pkl  # Heart disease model
├── label_encoders.pkl       # Feature encoders
├── retrain_model.py         # Model retraining scripts
├── retrain_heart_disease_model.py
├── test_pdf_generation.py   # Testing scripts
├── test_heart_disease.py
└── __pycache__/             # Python cache files
```

### Core Backend Modules

#### 1. FastAPI Application (`main.py`)
```python
app = FastAPI(
    title="Medical ML Platform API",
    description="FastAPI backend for heart disease and pneumonia prediction",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

#### 2. Machine Learning Models

**Model Loading**:
```python
def load_models():
    global models
    
    # Load pneumonia model
    with open("model.pkl", "rb") as f:
        models["pneumonia"] = pickle.load(f)
    
    # Load heart disease model
    with open("heart_disease_model.pkl", "rb") as f:
        models["heart_disease"] = pickle.load(f)
    
    # Load label encoders
    with open("label_encoders.pkl", "rb") as f:
        models["label_encoders"] = pickle.load(f)
```

**Heart Disease Prediction**:
```python
@app.post("/api/predict/heart-disease")
async def predict_heart_disease(request: HeartDiseasePredictionRequest):
    try:
        # Prepare input data
        input_data = prepare_heart_disease_input(request)
        
        # Make prediction
        prediction = models["heart_disease"].predict(input_data)[0]
        probability = models["heart_disease"].predict_proba(input_data)[0]
        
        # Generate recommendations
        recommendations = generate_heart_recommendations(request, prediction)
        
        return PredictionResponse(
            prediction="High Risk" if prediction == 1 else "Low Risk",
            confidence=max(probability) * 100,
            risk_level=determine_risk_level(max(probability)),
            recommendations=recommendations,
            timestamp=datetime.now().isoformat()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```

#### 3. PDF Generation (`pdf_generator.py`)

**PDF Report Generator Class**:
```python
class MedicalReportGenerator:
    def __init__(self):
        self.setup_custom_styles()
    
    def generate_patient_report(self, prediction_data, options=None):
        """Generate comprehensive patient report"""
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter)
        elements = []
        
        # Add header, patient info, results, charts, recommendations
        self.add_header(elements)
        self.add_patient_info(elements, prediction_data)
        self.add_prediction_results(elements, prediction_data)
        
        if options.get("include_charts"):
            self.add_risk_charts(elements, prediction_data)
        
        self.add_recommendations(elements, prediction_data)
        self.add_disclaimer(elements)
        
        doc.build(elements)
        return buffer
```

**Chart Generation**:
```python
def create_chart(self, chart_type="risk_distribution"):
    """Create matplotlib charts for reports"""
    fig, ax = plt.subplots(figsize=(8, 6))
    
    if chart_type == "risk_distribution":
        # Risk level pie chart
        sizes = [30, 45, 25]  # Low, Medium, High
        colors = ['#22c55e', '#f59e0b', '#ef4444']
        ax.pie(sizes, labels=['Low Risk', 'Medium Risk', 'High Risk'], 
               colors=colors, autopct='%1.1f%%')
    
    # Convert to image for PDF
    img_buffer = BytesIO()
    plt.savefig(img_buffer, format='PNG', dpi=300, bbox_inches='tight')
    plt.close()
    return img_buffer
```

### API Endpoints

#### Authentication Endpoints
```python
@app.post("/api/auth/login")
async def login(credentials: UserCredentials):
    # User authentication logic
    pass

@app.post("/api/auth/signup")
async def signup(user_data: UserSignup):
    # User registration logic
    pass
```

#### Prediction Endpoints
```python
@app.post("/api/predict/heart-disease")
async def predict_heart_disease(request: HeartDiseasePredictionRequest):
    # Heart disease prediction logic
    pass

@app.post("/api/predict/pneumonia")
async def predict_pneumonia(request: PneumoniaPredictionRequest):
    # Pneumonia prediction logic
    pass
```

#### PDF Generation Endpoints
```python
@app.post("/api/generate-pdf")
async def generate_pdf_report(request: PDFGenerationRequest):
    # Custom PDF generation
    pass

@app.get("/api/generate-pdf/analytics")
async def generate_analytics_report():
    # Analytics report generation
    pass

@app.get("/api/generate-pdf/test")
async def generate_test_pdf():
    # Test report generation
    pass
```

### Data Models & Validation

**Pydantic Models**:
```python
class HeartDiseasePredictionRequest(BaseModel):
    age: int
    sex: str  # "M" or "F"
    chest_pain_type: str
    resting_bp: int
    resting_ecg: str
    max_hr: int
    exercise_angina: str
    oldpeak: float
    st_slope: str

class PredictionResponse(BaseModel):
    prediction: str
    confidence: float
    risk_level: str
    recommendations: List[str]
    timestamp: str
```

### Model Training & Management

**Model Retraining**:
```python
# retrain_heart_disease_model.py
def retrain_heart_disease_model():
    # Load training data
    data = pd.read_csv("final data set.csv")
    
    # Preprocess data
    X, y = preprocess_data(data)
    
    # Train model
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X, y)
    
    # Save model
    with open("heart_disease_model.pkl", "wb") as f:
        pickle.dump(model, f)
```

### Error Handling & Logging
```python
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    logger.error(f"HTTP exception: {exc.detail}")
    return JSONResponse(
        status_code=exc.status_code,
        content={"message": exc.detail}
    )
```

---

## API Documentation

### Base URL
- **Development**: `http://localhost:8000`
- **Production**: `https://your-domain.com`

### Authentication
Most endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### Endpoints Overview

#### Health Check
```http
GET /
Response: {"message": "Medical ML Platform API", "status": "active"}
```

#### Heart Disease Prediction
```http
POST /api/predict/heart-disease
Content-Type: application/json

{
  "age": 45,
  "sex": "M",
  "chest_pain_type": "ATA",
  "resting_bp": 120,
  "resting_ecg": "Normal",
  "max_hr": 150,
  "exercise_angina": "N",
  "oldpeak": 1.0,
  "st_slope": "Up"
}

Response:
{
  "prediction": "Low Risk",
  "confidence": 85.5,
  "risk_level": "Low",
  "recommendations": [
    "Maintain current lifestyle",
    "Regular checkups recommended"
  ],
  "timestamp": "2025-01-15T10:30:00Z"
}
```

#### PDF Generation
```http
POST /api/generate-pdf
Content-Type: application/json

{
  "prediction_id": "PRED001",
  "report_type": "patient",
  "include_charts": true,
  "include_recommendations": true,
  "patient_data": {
    "patientName": "John Doe",
    "type": "Heart Disease",
    "riskLevel": "High",
    "probability": 0.87,
    "symptoms": ["Chest Pain", "Shortness of Breath"],
    "recommendations": ["Immediate consultation"]
  }
}

Response: PDF file download
```

### Error Responses
```json
{
  "detail": "Error message description",
  "status_code": 400
}
```

Common status codes:
- `400`: Bad Request - Invalid input data
- `401`: Unauthorized - Authentication required
- `404`: Not Found - Endpoint not found
- `422`: Validation Error - Pydantic validation failed
- `500`: Internal Server Error - Server-side error

---

## Architecture & Data Flow

### System Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   ML Models     │
│   (Next.js)     │    │   (FastAPI)     │    │   (pickle)      │
│                 │    │                 │    │                 │
│ • React Pages   │◄──►│ • API Routes    │◄──►│ • Heart Disease │
│ • UI Components │    │ • Data Validation│   │ • Pneumonia     │
│ • Form Handling │    │ • Business Logic│    │ • Encoders      │
│ • State Mgmt    │    │ • PDF Generation│    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Data Flow

#### Prediction Flow
1. User fills prediction form (Frontend)
2. Form validation with Zod schema (Frontend)
3. API request to backend endpoint (HTTP)
4. Data validation with Pydantic (Backend)
5. Model prediction with scikit-learn (Backend)
6. Response formatting and return (Backend)
7. Result display and PDF generation option (Frontend)

#### PDF Generation Flow
1. User clicks "Generate PDF" (Frontend)
2. Prediction data formatted for API (Frontend)
3. PDF generation request (HTTP)
4. Report generation with ReportLab (Backend)
5. Chart creation with Matplotlib (Backend)
6. PDF file streaming response (Backend)
7. File download in browser (Frontend)

### Database Schema (Conceptual)
While the current implementation uses file-based storage, here's the conceptual schema:

```sql
-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR UNIQUE NOT NULL,
    password_hash VARCHAR NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Predictions table
CREATE TABLE predictions (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    type VARCHAR NOT NULL, -- 'heart_disease' or 'pneumonia'
    input_data JSON NOT NULL,
    result JSON NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- PDF Reports table
CREATE TABLE pdf_reports (
    id UUID PRIMARY KEY,
    prediction_id UUID REFERENCES predictions(id),
    file_path VARCHAR NOT NULL,
    generated_at TIMESTAMP DEFAULT NOW()
);
```

---

## Development Guide

### Prerequisites
- **Node.js** 18+ (for frontend)
- **Python** 3.12+ (for backend)
- **pnpm** (package manager)
- **Git** (version control)

### Setup Instructions

#### Frontend Setup
```bash
# Clone repository
git clone <repository-url>
cd ml-medical-platform

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

#### Backend Setup
```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start backend server
python main.py
```

### Development Workflow

#### Adding New Features
1. **Create Feature Branch**
   ```bash
   git checkout -b feature/new-prediction-model
   ```

2. **Frontend Development**
   ```bash
   # Create new page
   touch app/dashboard/new-feature/page.tsx
   
   # Add routing and navigation
   # Update sidebar navigation
   # Add form components and validation
   ```

3. **Backend Development**
   ```bash
   # Add new endpoint
   @app.post("/api/predict/new-model")
   async def predict_new_model(request: NewModelRequest):
       pass
   
   # Add Pydantic models
   class NewModelRequest(BaseModel):
       # Define request schema
       pass
   ```

4. **Testing**
   ```bash
   # Frontend testing
   pnpm test
   
   # Backend testing
   python -m pytest
   ```

#### Code Standards

**Frontend (TypeScript/React)**:
```typescript
// Use TypeScript strictly
interface ComponentProps {
  title: string;
  onSubmit: (data: FormData) => void;
}

// Functional components with hooks
const MyComponent: React.FC<ComponentProps> = ({ title, onSubmit }) => {
  const [data, setData] = useState<FormData | null>(null);
  
  return (
    <div className="flex flex-col space-y-4">
      {/* Component content */}
    </div>
  );
};
```

**Backend (Python)**:
```python
# Use type hints
def predict_disease(data: Dict[str, Any]) -> PredictionResult:
    """
    Predict disease risk based on input data.
    
    Args:
        data: Patient input data
        
    Returns:
        Prediction result with confidence and recommendations
    """
    # Implementation
    pass

# Use Pydantic for validation
class PredictionRequest(BaseModel):
    age: int = Field(..., ge=1, le=120, description="Patient age")
    symptoms: List[str] = Field(..., description="List of symptoms")
```

### Environment Variables

**Frontend (.env.local)**:
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=Medical ML Platform
```

**Backend (.env)**:
```bash
MODEL_PATH=./models/
LOG_LEVEL=INFO
CORS_ORIGINS=http://localhost:3000
```

### Debugging

**Frontend Debugging**:
- Use React Developer Tools
- Chrome DevTools for network requests
- Next.js built-in error overlay
- Console logging for state debugging

**Backend Debugging**:
- FastAPI automatic docs at `/docs`
- Python debugger with `pdb`
- Logging with structured output
- API testing with curl or Postman

---

## Deployment Guide

### Production Build

#### Frontend Build
```bash
# Build for production
pnpm build

# Start production server
pnpm start
```

#### Backend Deployment
```bash
# Install production dependencies
pip install -r requirements.txt

# Start with Gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
```

### Docker Deployment

**Frontend Dockerfile**:
```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

**Backend Dockerfile**:
```dockerfile
FROM python:3.12-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**docker-compose.yml**:
```yaml
version: '3.8'
services:
  frontend:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://backend:8000
    depends_on:
      - backend

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    volumes:
      - ./backend/models:/app/models
```

### Cloud Deployment

#### Vercel (Frontend)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

#### Heroku (Backend)
```bash
# Create Procfile
echo "web: uvicorn main:app --host=0.0.0.0 --port=\$PORT" > Procfile

# Deploy
heroku create medical-ml-backend
git push heroku main
```

#### AWS ECS/Fargate
1. Build and push Docker images to ECR
2. Create ECS cluster and task definitions
3. Set up Application Load Balancer
4. Configure auto-scaling and monitoring

### Monitoring & Analytics
- **Frontend**: Vercel Analytics, Google Analytics
- **Backend**: CloudWatch, DataDog, Sentry
- **Uptime**: Pingdom, UptimeRobot
- **Performance**: Lighthouse CI, WebPageTest

### Security Considerations
- HTTPS everywhere
- CORS configuration
- Input validation and sanitization
- Authentication and authorization
- Rate limiting
- Security headers
- Dependency vulnerability scanning

---

This comprehensive documentation covers all aspects of the Medical ML Platform. For specific questions or additional details about any section, please refer to the code comments or reach out to the development team.

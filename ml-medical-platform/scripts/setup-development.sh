#!/bin/bash
# Complete development setup script

echo "=== Medical ML Platform Development Setup ==="

# Setup backend
echo "1. Setting up FastAPI backend..."
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Create necessary directories
mkdir -p models
mkdir -p data

echo "Backend setup complete!"

# Return to root directory
cd ..

# Setup frontend
echo "2. Setting up Next.js frontend..."
npm install

echo "Frontend setup complete!"

echo "=== Setup Complete ==="
echo ""
echo "To start development:"
echo "1. Start backend: cd backend && source venv/bin/activate && python main.py"
echo "2. Start frontend: npm run dev"
echo ""
echo "Backend will run on: http://localhost:8000"
echo "Frontend will run on: http://localhost:3000"
echo "API Documentation: http://localhost:8000/docs"

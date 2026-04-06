# AI Grocery Optimizer

An AI-powered grocery receipt optimizer.

## Project Structure

This project has two main parts:

1. **Frontend**: A React application powered by Vite.
2. **Backend**: A FastAPI application using SQLAlchemy and Python.

## Running the Application

### 1. Backend API

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Virtual Environment (if not existing):
   ```bash
   python -m venv venv
   # On Windows (Admin/Powershell):
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   .\venv\Scripts\activate
   
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the server:
   ```bash
   uvicorn app.main:app --reload
   ```
   The API will be accessible at [http://localhost:8000](http://localhost:8000), and the documentation at [http://localhost:8000/docs](http://localhost:8000/docs).

### 2. Frontend Application

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   # On Windows (Admin/Powershell):
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
   npm run dev

   # On macOS/Linux:
   npm run dev
   ```
   The frontend will be available at [http://localhost:5173](http://localhost:5173).
